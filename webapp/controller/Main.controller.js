sap.ui.define([
    "com/gasco/bd/rolperfil/app/controller/BaseController",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/export/Spreadsheet",
    "sap/m/MessageToast"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, MessageBox, JSONModel, Filter, FilterOperator, Spreadsheet, MessageToast) {
        "use strict";

        return Controller.extend("com.gasco.bd.rolperfil.app.controller.Main", {

            onInit: function () {
                this.onBusyDialog("open");
                this.getOwnerComponent().getModel().metadataLoaded().then(this._onMetadataLoaded.bind(this));
            },

            _onMetadataLoaded: async function () {
                let oModelRoles = new JSONModel([]);
                this.getView().setModel(oModelRoles, "oModelRoles");

                let oModelPerfil = new JSONModel([]);
                this.getView().setModel(oModelPerfil, "oModelPerfil");


                const response = await this.getOdataServiceExpand("ROLES", [], "ROLESXACCIONES/ACCION");
                const responsePerfil = await this.getOdataService("PERFILES", []);

                this.onBusyDialog("close");
                if (response.state) {
                    oModelRoles.setSizeLimit(response.rsp.length);
                    oModelRoles.setData(response.rsp);
                    oModelRoles.refresh();
                } else {
                    MessageBox.error("Ha ocurrido un error al obtener los registros.", {
                        title: "Obtención Roles",
                        details: response.msg
                    });
                }

                if (responsePerfil.state) {
                    oModelPerfil.setSizeLimit(responsePerfil.rsp.length);
                    oModelPerfil.setData(responsePerfil.rsp);
                    oModelPerfil.refresh();
                } else {
                    MessageBox.error("Ha ocurrido un error al obtener los registros.", {
                        title: "Obtención Perfiles",
                        details: responsePerfil.msg
                    });
                }
            },

            updateFinishedPer: function (oEvent) {
                let total = oEvent.getParameter('total');
                this.getView().byId("titlePerfiles").setText("Registros (" + total + ")");
                this._onDataLoadedPerfil("idPerfilTable");
            },

            onResetRol: function () {
                this.getView().byId("ipNombreRolSearch").setValue();
                this.getView().byId("slEstadoRolSearch").setSelectedKey();
                this.onSearchLiveRol();
            },

            onRefreshRol: function () {
                this.onBusyDialog("open");
                this._onMetadataLoaded();
                this.onSearchLiveRol();
            },

            updateFinishedRol: function (oEvent) {
                let total = oEvent.getParameter('total');
                this.getView().byId("titleRoles").setText("Registros (" + total + ")");
                this._onDataLoaded("idRolTable");
            },

            onResetPerfil: function () {
                this.getView().byId("ipNombrePerSearch").setValue();
                this.getView().byId("slEstadoPerSearch").setSelectedKey();
                this.onSearchLivePer();
            },

            onRefreshPerfil: function () {
                this.onBusyDialog("open");
                this._onMetadataLoaded();
                this.onSearchLivePer();
            },

            onEditPerfil: function (oEvent) {
                this.oViewEditPerfil = sap.ui.xmlfragment("com.gasco.bd.rolperfil.app.view.framents.EditPerfil", this);
                this.getView().addDependent(this.oViewEditPerfil);
                this.oViewEditPerfil.addStyleClass(this.getOwnerComponent().getContentDensityClass());
                this.oViewEditPerfil.attachAfterClose(function () {
                    this.oViewEditPerfil.destroy();
                }.bind(this));

                const object = oEvent.getSource().getBindingContext("oModelPerfil").getObject();
                this.keyEditar = this.getOwnerComponent().getModel().createKey("/PERFILES", {
                    ID_PERFILES: object.ID_PERFILES
                });

                const path = oEvent.getSource().getBindingContext("oModelPerfil").getPath();
                this.oViewEditPerfil.bindElement({
                    path: path,
                    model: "oModelPerfil"
                });

                this.oViewEditPerfil.open();
            },

            onCloseEditPerfil: function () {
                this.onRefreshPerfil();
                this.oViewEditPerfil.close();
            },

            onSaveEditPerfil: function () {
                if (!this.validarPerfilEdit()) {
                    var nombre = sap.ui.getCore().byId("ipNombrePerEdit").getValue().trim();
                    var descripcion = sap.ui.getCore().byId("ipDescrPerEdit").getValue().trim();
                    var estado = sap.ui.getCore().byId("slEstadoPerEdit").getSelectedKey();

                    var json = {
                        NOMBRE_PERFIL: nombre,
                        DESCRIPCION: descripcion,
                        ESTADO: estado
                    };

                    this.onBusyDialog("open");
                    this.updateService(this.keyEditar, json).then(function (response) {
                        this.onBusyDialog("close");
                        if (response.state) {
                            this.onCloseEditPerfil();
                            MessageBox.success("Se ha editado el registro correctamente.", {
                                title: "Edición Perfil"
                            });
                        } else {
                            MessageBox.error(response.msg, {
                                title: "Edición Perfil"
                            });
                        }
                    }.bind(this));
                } else {
                    MessageToast.show("Complete todos los campos para continuar.");
                }
            },

            onEditRol: function (oEvent) {
                this.oViewEditRol = sap.ui.xmlfragment("com.gasco.bd.rolperfil.app.view.fragments.EditRol", this);
                this.getView().addDependent(this.oViewEditRol);
                this.oViewEditRol.addStyleClass(this.getOwnerComponent().getContentDensityClass());
                this.oViewEditRol.attachAfterClose(function () {
                    this.oViewEditRol.destroy();
                }.bind(this));

                const object = oEvent.getSource().getBindingContext("oModelRoles").getObject();
                this.keyEditar = this.getOwnerComponent().getModel().createKey("/ROLES", {
                    ID_ROLES: object.ID_ROLES
                });

                const path = oEvent.getSource().getBindingContext("oModelRoles").getPath();
                this.oViewEditRol.bindElement({
                    path: path,
                    model: "oModelRoles"
                });

                this.oViewEditRol.open();
            },

            onCloseEditRol: function () {
                this.onRefreshRol();
                this.oViewEditRol.close();
            },

            onSaveEditRol: function () {
                if (!this.validarEdit()) {
                    var nombre = sap.ui.getCore().byId("ipNombreRolEdit").getValue().trim();
                    var descripcion = sap.ui.getCore().byId("ipDescrRolEdit").getValue().trim();
                    var estado = sap.ui.getCore().byId("slEstadoRolEdit").getSelectedKey();

                    var json = {
                        NOMBRE: nombre,
                        DESCRIPCION: descripcion,
                        ESTADO: estado
                    };

                    this.onBusyDialog("open");
                    this.updateService(this.keyEditar, json).then(function (response) {
                        this.onBusyDialog("close");
                        if (response.state) {
                            this.onCloseEditRol();
                            MessageBox.success("Se ha editado el registro correctamente.", {
                                title: "Edición Rol"
                            });
                        } else {
                            MessageBox.error(response.msg, {
                                title: "Edición Rol"
                            });
                        }
                    }.bind(this));
                } else {
                    MessageToast.show("Complete todos los campos para continuar.");
                }
            },

            onGestionPerfil: function (oEvent) {
                this.oViewGestionPerfil = sap.ui.xmlfragment("com.gasco.bd.rolperfil.app.view.fragments.GestionPerfil", this);
                this.getView().addDependent(this.oViewGestionPerfil);
                this.oViewGestionPerfil.addStyleClass(this.getOwnerComponent().getContentDensityClass());
                this.oViewGestionPerfil.attachAfterClose(function () {
                    this.oViewGestionPerfil.destroy();
                }.bind(this));

                const oModelNPP = new JSONModel([]);
                this.getView().setModel(oModelNPP, "oModelNPP");

                const oModelAUP = new JSONModel([]);
                this.getView().setModel(oModelAUP, "oModelAUP");

                const oModelArray = new JSONModel([]);
                this.getView().setModel(oModelArray, "oModelArray");

                const oModelUsuarios = new JSONModel([]);
                this.getView().setModel(oModelUsuarios, "oModelUsuarios");

                this.accion = "perfiles";

                this.perfilId = oEvent.getSource().getBindingContext("oModelPerfil").getObject().ID_PERFILES;

                this.onBusyDialog("open");

                this.getNodoPerfil(this.perfilId).then(function (responseTD) {
                    this.getUsuarioPerfil(this.perfilId).then(function (responseAU) {
                        this.onBusyDialog("close");
                        //Tipo Documento
                        if (responseTD.state) {
                            oModelNPP.setData(responseTD.rsp);
                            oModelNPP.refresh();

                            oModelArray.setData(responseTD.rsp);
                            oModelArray.refresh();
                        }

                        //Acceso Usuarios
                        if (responseAU.state) {
                            oModelAUP.setData(responseAU.rsp);
                            oModelAUP.refresh();

                            oModelUsuarios.setData(responseAU.rsp);
                            oModelUsuarios.refresh();
                        }

                        this.oViewGestionPerfil.open();
                    }.bind(this));
                }.bind(this));
            },

            onCloseGestionPerfil: function () {
                this.oViewGestionPerfil.close();
            },

            onGestionRol: async function (oEvent) {
                this.oViewUserRoles = sap.ui.xmlfragment("com.gasco.bd.rolperfil.app.view.fragments.GestionRol", this);
                this.getView().addDependent(this.oViewUserRoles);
                this.oViewUserRoles.addStyleClass(this.getOwnerComponent().getContentDensityClass());
                this.oViewUserRoles.attachAfterClose(function () {
                    this.oViewUserRoles.destroy();
                }.bind(this));

                const oModelTDP = new JSONModel([]);
                this.getView().setModel(oModelTDP, "oModelTDP");

                const oModelAUP = new JSONModel([]);
                this.getView().setModel(oModelAUP, "oModelAUP");

                const oModelArray = new JSONModel([]);
                this.getView().setModel(oModelArray, "oModelArray");

                const oModelUsuarios = new JSONModel([]);
                this.getView().setModel(oModelUsuarios, "oModelUsuarios");

                this.accion = "roles";

                this.rolId = oEvent.getSource().getBindingContext("oModelRoles").getObject().ID_ROLES;

                this.onBusyDialog("open");

                this.getTipoDocumentoRol(this.rolId).then(function (responseTD) {
                    this.getUsuariosRol(this.rolId).then(function (responseAU) {
                        this.onBusyDialog("close");
                        //Tipo Documento
                        if (responseTD.state) {
                            oModelTDP.setData(responseTD.rsp);
                            oModelTDP.refresh();

                            oModelArray.setData(responseTD.rsp);
                            oModelArray.refresh();
                        }

                        //Acceso Usuarios
                        if (responseAU.state) {
                            oModelAUP.setData(responseAU.rsp);
                            oModelAUP.refresh();

                            oModelUsuarios.setData(responseAU.rsp);
                            oModelUsuarios.refresh();
                        }

                        this.oViewUserRoles.open();
                    }.bind(this));
                }.bind(this));
            },

            onCloseUserRole: function () {
                this.oViewUserRoles.close();
            },

            updateFinishedNPP: function (oEvent) {
                let total = oEvent.getParameter('total');
                sap.ui.getCore().byId("tNodpoPortalP").setText("Registros (" + total + ")");
            },

            updateFinishedAUPP: function (oEvent) {
                let total = oEvent.getParameter('total');
                sap.ui.getCore().byId("tAccesoUsuarioPP").setText("Registros (" + total + ")");
            },

            updateFinishedTDP: function (oEvent) {
                let total = oEvent.getParameter('total');
                sap.ui.getCore().byId("tTipoDocumentoP").setText("Registros (" + total + ")");
            },

            updateFinishedAUP: function (oEvent) {
                let total = oEvent.getParameter('total');
                sap.ui.getCore().byId("tAccesoUsuarioP").setText("Registros (" + total + ")");
            },

            onCloseAddTP: function () {
                this.oViewTipoDocumentoRol.close();
            },

            onCloseAddPerfil: function () {
                this.dlgAddRol.close();
            },

            onSaveLocalPortal: function () {
                let oModelArray = this.getView().getModel("oModelArray").getData();
                this.onBusyDialog("open");
                this.recursivaPortal(oModelArray, this.perfilId).then(function (response) {
                    this.onBusyDialog("close");
                    if (response.state) {
                        this.onRefreshNPEdit();
                        this.dlgAddRol.close();
                        MessageBox.success("Se ha asignado los nodos de portal correctamente.", {
                            title: "Asignación Nodo Portal"
                        });
                    } else {
                        MessageBox.warning(response.msg, {
                            title: "Asignación Nodo Portal",
                            details: response.errores
                        });
                    }
                }.bind(this));
            },

            recursivaPortal: function (arr, perfilId) {
                return new Promise(function resolver(resolve) {
                    let errores = [];
                    let recursiva = function (j, model) {
                        if (j === model.length) {
                            if (errores.length > 0) {
                                resolve({ state: false, errores: errores, msg: "Los siguientes nodos de portales tuvieron problemas en su asignación:" });
                            } else {
                                resolve({ state: true, msg: "OK" });
                            }
                        } else {
                            let object = model[j];
                            if (object.SELECTED) {
                                let properties = {
                                    ID_NODOSXPERFILES: 0,
                                    ID_PERFILES: perfilId,
                                    ID_CATEGORIA: object.ID_CATEGORIA
                                };
                                this.createService("Nodos_Perfiles", properties).then(function (response) {
                                    if (!response.state) {
                                        errores.push({ Nodo: model[j].NODO, motivo: response.msg });
                                    }
                                    j++;
                                    recursiva(j, arr);
                                }.bind(this));
                            } else {
                                j++;
                                recursiva(j, arr);
                            }
                        }
                    }.bind(this);
                    recursiva(0, arr);
                }.bind(this));
            },

            onSaveLocalTD: function () {
                let oModelArray = this.getView().getModel("oModelArray").getData();
                this.onBusyDialog("open");
                this.recursivaTDP(oModelArray, this.rolId).then(function (responseTD) {
                    this.onBusyDialog("close");
                    if (responseTD.state) {
                        this.onRefreshTDEdit();
                        this.oViewTipoDocumentoRol.close();
                        MessageBox.success("Se ha asignado los tipos de documento correctamente.", {
                            title: "Asignación Tipo Documento"
                        });
                    } else {
                        MessageBox.warning(responseTD.msg, {
                            title: "Asignación Tipo Documento",
                            details: responseTD.errores
                        });
                    }
                }.bind(this));
            },

            recursivaTDP: function (arr, rolId) {
                return new Promise(function resolver(resolve) {
                    let errores = [];
                    let recursiva = function (j, model) {
                        if (j === model.length) {
                            if (errores.length > 0) {
                                resolve({ state: false, errores: errores, msg: "Los siguientes tipos de documento tuvieron problemas en su asignación:" });
                            } else {
                                resolve({ state: true, msg: "OK" });
                            }
                        } else {
                            let object = model[j];
                            if (object.CREATE) {
                                let properties = {
                                    ID_ROLESXTD: 0,
                                    ID_ROLES: rolId,
                                    ID_TIPO_DOCUMENTO: object.ID_TIPO_DOCUMENTO
                                };
                                this.createService("Roles_Tipo_Documento", properties).then(function (response) {
                                    if (!response.state) {
                                        errores.push({ TipoDocumento: object.TIPO_DOCUMENTO, motivo: response.msg });
                                    }
                                    j++;
                                    recursiva(j, arr);
                                }.bind(this));
                            } else {
                                j++;
                                recursiva(j, arr);
                            }
                        }
                    }.bind(this);
                    recursiva(0, arr);
                }.bind(this));
            },

            onDeleteAUPEdit: function () {
                const oTable = sap.ui.getCore().byId("idAUPTable");
                const oItems = oTable.getSelectedItems();
                if (oItems.length > 0) {
                    MessageBox.information("¿Está a punto de eliminar los registros seleccionados, desea continuar?", {
                        actions: ["Continuar", "Cancelar"],
                        emphasizedAction: "Continuar",
                        onClose: async function (oAction) {
                            if (oAction === "Continuar") {
                                this.onBusyDialog("open");
                                const deleted = await this.onDeleteAUP(oItems);
                                this.onBusyDialog("close");

                                if (deleted.state) {
                                    oTable.removeSelections(true);
                                    this.onRefreshAUPEdit();
                                    MessageToast.show("Los registros se han eliminado correctamente.");
                                } else {
                                    MessageBox.error("Los siguientes registros tuvieron problemas al realizar la acción:", {
                                        title: "Eliminar Registros",
                                        details: deleted.errores
                                    });
                                }
                            }
                        }.bind(this)
                    });
                } else {
                    MessageToast.show("Debe seleccionar al menos un registro para realizar la acción.");
                }
            },

            onDeleteAUP: function (indexs) {
                return new Promise(function (resolve) {
                    const errores = [];
                    const oTable = sap.ui.getCore().byId("idAUPTable");
                    let recursiva = async function (j, model) {
                        if (j === model.length) {
                            if (errores.length > 0) {
                                resolve({ state: false, errores: errores });
                            } else {
                                resolve({ state: true });
                            }
                        } else {
                            const object = oTable.getSelectedContexts()[j].getObject();
                            const path = this.getView().getModel().createKey("/PERFILES_USUARIOS", {
                                ID_PERFILESXUSUARIO: object.ID_PERFILESXUSUARIO
                            });
                            const response = await this.onDeleteService(path);
                            if (!response.state) {
                                errores.push({ Error: response.msg });
                            }
                            j++;
                            recursiva(j, indexs);
                        }
                    }.bind(this);
                    recursiva(0, indexs);
                }.bind(this));
            },

            onDeleteNPEdit: function () {
                const oTable = sap.ui.getCore().byId("idNPPTable");
                const oItems = oTable.getSelectedItems();
                if (oItems.length > 0) {
                    MessageBox.information("¿Está a punto de eliminar los registros seleccionados, desea continuar?", {
                        actions: ["Continuar", "Cancelar"],
                        emphasizedAction: "Continuar",
                        onClose: async function (oAction) {
                            if (oAction === "Continuar") {
                                this.onBusyDialog("open");
                                const deleted = await this.onDeleteNP(oItems);
                                this.onBusyDialog("close");

                                if (deleted.state) {
                                    oTable.removeSelections(true);
                                    this.onRefreshNPEdit();
                                    MessageToast.show("Los registros se han eliminado correctamente.");
                                } else {
                                    MessageBox.error("Los siguientes registros tuvieron problemas al realizar la acción:", {
                                        title: "Eliminar Registros",
                                        details: deleted.errores
                                    });
                                }
                            }
                        }.bind(this)
                    });
                } else {
                    MessageToast.show("Debe seleccionar al menos un registro para realizar la acción.");
                }
            },

            onDeleteNP: function (indexs) {
                return new Promise(function (resolve) {
                    const errores = [];
                    const oTable = sap.ui.getCore().byId("idNPPTable");
                    let recursiva = async function (j, model) {
                        if (j === model.length) {
                            if (errores.length > 0) {
                                resolve({ state: false, errores: errores });
                            } else {
                                resolve({ state: true });
                            }
                        } else {
                            const object = oTable.getSelectedContexts()[j].getObject();
                            const path = this.getView().getModel().createKey("/NODOS_PERFILES", {
                                ID_NODOSXPERFILES: object.ID_NODOSXPERFILES
                            });
                            const response = await this.onDeleteService(path);
                            if (!response.state) {
                                errores.push({ Error: response.msg });
                            }
                            j++;
                            recursiva(j, indexs);
                        }
                    }.bind(this);
                    recursiva(0, indexs);
                }.bind(this));
            },

            onDeleteTDEdit: function () {
                const oTable = sap.ui.getCore().byId("idTDTable");
                const oItems = oTable.getSelectedItems();
                if (oItems.length > 0) {
                    MessageBox.information("¿Está a punto de eliminar los registros seleccionados, desea continuar?", {
                        actions: ["Continuar", "Cancelar"],
                        emphasizedAction: "Continuar",
                        onClose: async function (oAction) {
                            if (oAction === "Continuar") {
                                this.onBusyDialog("open");
                                const deleted = await this.onDeleteTD(oItems);
                                this.onBusyDialog("close");

                                if (deleted.state) {
                                    oTable.removeSelections(true);
                                    this.onRefreshTDEdit();
                                    MessageToast.show("Los registros se han eliminado correctamente.");
                                } else {
                                    MessageBox.error("Los siguientes registros tuvieron problemas al realizar la acción:", {
                                        title: "Eliminar Registros",
                                        details: deleted.errores
                                    });
                                }
                            }
                        }.bind(this)
                    });
                } else {
                    MessageToast.show("Debe seleccionar al menos un registro para realizar la acción.");
                }
            },

            onDeleteTD: function (indexs) {
                return new Promise(function (resolve) {
                    const errores = [];
                    const oTable = sap.ui.getCore().byId("idTDTable");
                    let recursiva = async function (j, model) {
                        if (j === model.length) {
                            if (errores.length > 0) {
                                resolve({ state: false, errores: errores });
                            } else {
                                resolve({ state: true });
                            }
                        } else {
                            const object = oTable.getSelectedContexts()[j].getObject();
                            const path = this.getView().getModel().createKey("/ROLES_TIPO_DOCUMENTO", {
                                ID_ROLESXTD: object.ID_ROLESXTD
                            });
                            const response = await this.onDeleteService(path);
                            if (!response.state) {
                                errores.push({ Error: response.msg });
                            }
                            j++;
                            recursiva(j, indexs);
                        }
                    }.bind(this);
                    recursiva(0, indexs);
                }.bind(this));
            },

            onRefreshNPEdit: function () {
                const oModelNPP = this.getView().getModel("oModelNPP");
                const oModelArray = this.getView().getModel("oModelArray");
                this.onBusyDialog("open");
                this.getNodoPerfil(this.perfilId).then(function (response) {
                    this.onBusyDialog("close");
                    if (response.state) {
                        oModelNPP.setData(response.rsp);
                        oModelNPP.refresh();

                        oModelArray.setData(response.rsp);
                        oModelArray.refresh();
                    }
                }.bind(this));
            },

            onRefreshAUPEdit: function () {
                const oModelAUP = this.getView().getModel("oModelAUP");
                this.onBusyDialog("open");
                this.getUsuarioPerfil(this.perfilId).then(function (response) {
                    this.onBusyDialog("close");
                    if (response.state) {
                        oModelAUP.setData(response.rsp);
                        oModelAUP.refresh();
                    }
                }.bind(this));
            },

            onRefreshTDEdit: function () {
                const oModelTDP = this.getView().getModel("oModelTDP");
                this.onBusyDialog("open");
                this.getTipoDocumentoRol(this.rolId).then(function (responseTD) {
                    this.onBusyDialog("close");
                    if (responseTD.state) {
                        oModelTDP.setData(responseTD.rsp);
                        oModelTDP.refresh();
                    }
                }.bind(this));
            },

            onSearchNPEdit: function (oEvent) {
                let oTable = sap.ui.getCore().byId("idNPPTable");
                let value = oEvent.getParameter('newValue');

                let filtros = [];
                let finalFilter = [];
                if (value !== "") {
                    let filtroRuta = new Filter({
                        path: "perfilToNodo/ORIGEN",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: value,
                        caseSensitive: false
                    });
                    let filtroNombre = new Filter({
                        path: "perfilToNodo/TITULO",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: value,
                        caseSensitive: false
                    });
                    let filtroDescripción = new Filter({
                        path: "perfilToNodo/DESCRIPCION",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: value,
                        caseSensitive: false
                    });
                    filtros.push(filtroRuta);
                    filtros.push(filtroNombre);
                    filtros.push(filtroDescripción);

                    finalFilter = new sap.ui.model.Filter({
                        filters: filtros,
                        and: false
                    });
                }

                oTable.getBinding("items").filter(finalFilter, sap.ui.model.FilterType.Application);
            },

            onSearchAUPEdit: function (oEvent) {
                let oTable = sap.ui.getCore().byId("idAUPTable");
                let value = oEvent.getParameter('newValue');

                let filtros = [];
                let finalFilter = [];
                if (value !== "") {
                    let filtroUsername = new Filter({
                        path: "perfilToUsuario/USERNAMAME",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: value,
                        caseSensitive: false
                    });
                    let filtroNombre = new Filter({
                        path: "perfilToUsuario/NOMBRE",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: value,
                        caseSensitive: false
                    });
                    let filtroApellido = new Filter({
                        path: "perfilToUsuario/APELLIDO",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: value,
                        caseSensitive: false
                    });
                    let filtroCorreo = new Filter({
                        path: "perfilToUsuario/CORREO",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: value,
                        caseSensitive: false
                    });
                    filtros.push(filtroUsername);
                    filtros.push(filtroNombre);
                    filtros.push(filtroApellido);
                    filtros.push(filtroCorreo);

                    finalFilter = new sap.ui.model.Filter({
                        filters: filtros,
                        and: false
                    });
                }
                oTable.getBinding("items").filter(finalFilter, sap.ui.model.FilterType.Application);
            },

            onSearchTDEdit: function (oEvent) {
                let oTable = sap.ui.getCore().byId("idTDTable");
                let value = oEvent.getParameter('newValue');

                let filtros = [];
                let finalFilter = [];
                if (value !== "") {
                    let filtroRuta = new Filter({
                        path: "rolesToTipoDocumento/results/0/RUTA",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: value,
                        caseSensitive: false
                    });
                    let filtroNombre = new Filter({
                        path: "rolesToTipoDocumento/results/0/NOMBRE",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: value,
                        caseSensitive: false
                    });
                    let filtroDescripción = new Filter({
                        path: "rolesToTipoDocumento/results/0/DESCRIPCION",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: value,
                        caseSensitive: false
                    });
                    filtros.push(filtroRuta);
                    filtros.push(filtroNombre);
                    filtros.push(filtroDescripción);

                    finalFilter = new sap.ui.model.Filter({
                        filters: filtros,
                        and: false
                    });
                }

                oTable.getBinding("items").filter(finalFilter, sap.ui.model.FilterType.Application);
            },

            onSearchAUEdit: function (oEvent) {
                let oTable = sap.ui.getCore().byId("idAUTable");
                let value = oEvent.getParameter('newValue');

                let filtros = [];
                let finalFilter = [];
                if (value !== "") {
                    let filtroUsername = new Filter({
                        path: "rolesToUsuario/USERNAMAME",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: value,
                        caseSensitive: false
                    });
                    let filtroNombre = new Filter({
                        path: "rolesToUsuario/NOMBRE",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: value,
                        caseSensitive: false
                    });
                    let filtroApellido = new Filter({
                        path: "rolesToUsuario/APELLIDO",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: value,
                        caseSensitive: false
                    });
                    let filtroCorreo = new Filter({
                        path: "rolesToUsuario/CORREO",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: value,
                        caseSensitive: false
                    });
                    filtros.push(filtroUsername);
                    filtros.push(filtroNombre);
                    filtros.push(filtroApellido);
                    filtros.push(filtroCorreo);

                    finalFilter = new sap.ui.model.Filter({
                        filters: filtros,
                        and: false
                    });
                }
                oTable.getBinding("items").filter(finalFilter, sap.ui.model.FilterType.Application);
            },

            handleClose: function (oEvent) {
                let oItems = oEvent.getParameter('selectedContexts');
                this.onBusyDialog("open");

                if (this.accion === "roles") {
                    this.recursivaAUP(oItems, this.rolId).then(function (responseAU) {
                        this.onBusyDialog("close");
                        if (responseAU.state) {
                            this.onRefreshAUEdit();
                            this.onCloseHandle();
                            MessageBox.success("Se ha asignado los accesos de usuario.", {
                                title: "Asignación Usuario"
                            });
                        } else {
                            MessageBox.warning(responseAU.msg, {
                                title: "Asignación Usuarios",
                                details: responseAU.errores
                            });
                        }
                    }.bind(this));
                } else {
                    this.recursivaAUN(oItems, this.perfilId).then(function (responseAU) {
                        this.onBusyDialog("close");
                        if (responseAU.state) {
                            this.onRefreshAUPEdit();
                            this.onCloseHandle();
                            MessageBox.success("Se ha asignado los accesos de usuario.", {
                                title: "Asignación Usuario"
                            });
                        } else {
                            MessageBox.warning(responseAU.msg, {
                                title: "Asignación Usuarios",
                                details: responseAU.errores
                            });
                        }
                    }.bind(this));
                }
            },

            recursivaAUN: function (arr, perfilId) {
                return new Promise(function resolver(resolve) {
                    let errores = [];
                    let recursiva = function (j, model) {
                        if (j === model.length) {
                            if (errores.length > 0) {
                                resolve({ state: false, errores: errores, msg: "los siguientes accesos de usuario tuvieron problemas en su asignación:" });
                            } else {
                                resolve({ state: true, msg: "OK" });
                            }
                        } else {
                            let properties = {
                                ID_PERFILESXUSUARIO: 0,
                                ID_PERFILES: perfilId,
                                ID_USUARIO: model[j].getObject().ID_USUARIO
                            };
                            this.createService("Perfiles_Usuarios", properties).then(function (response) {
                                if (!response.state) {
                                    errores.push({ AccesoUsuario: model[j].USERNAME, motivo: response.msg });
                                }
                                j++;
                                recursiva(j, arr);
                            }.bind(this));
                        }
                    }.bind(this);
                    recursiva(0, arr);
                }.bind(this));
            },

            recursivaAUP: function (arr, rolId) {
                return new Promise(function resolver(resolve) {
                    let errores = [];
                    let recursiva = function (j, model) {
                        if (j === model.length) {
                            if (errores.length > 0) {
                                resolve({ state: false, errores: errores, msg: "Los siguientes accesos de usuario tuvieron problemas en su asignación:" });
                            } else {
                                resolve({ state: true, msg: "OK" });
                            }
                        } else {
                            if (!model[j].getObject().Blocked) {
                                let properties = {
                                    ID_ROLESXUSUARIO: 0,
                                    ID_ROLES: rolId,
                                    ID_USUARIO: model[j].getObject().ID_USUARIO
                                };
                                this.createService("Roles_Usuarios", properties).then(function (response) {
                                    if (!response.state) {
                                        errores.push({ AccesoUsuario: model[j].USERNAME, motivo: response.msg });
                                    }
                                    j++;
                                    recursiva(j, arr);
                                }.bind(this));
                            } else {
                                j++;
                                recursiva(j, arr);
                            }
                        }
                    }.bind(this);
                    recursiva(0, arr);
                }.bind(this));
            },

            onDeleteAUEdit: function () {
                const oTable = sap.ui.getCore().byId("idAUTable");
                const oItems = oTable.getSelectedItems();
                if (oItems.length > 0) {
                    MessageBox.information("¿Está a punto de eliminar los registros seleccionados, desea continuar?", {
                        actions: ["Continuar", "Cancelar"],
                        emphasizedAction: "Continuar",
                        onClose: async function (oAction) {
                            if (oAction === "Continuar") {
                                this.onBusyDialog("open");
                                const deleted = await this.onDeleteAU(oItems);
                                this.onBusyDialog("close");

                                if (deleted.state) {
                                    oTable.removeSelections(true);
                                    this.onRefreshAUEdit();
                                    MessageToast.show("Los registros se han eliminado correctamente.");
                                } else {
                                    MessageBox.error("Los siguientes registros tuvieron problemas al realizar la acción:", {
                                        title: "Eliminar Registros",
                                        details: deleted.errores
                                    });
                                }
                            }
                        }.bind(this)
                    });
                } else {
                    MessageToast.show("Debe seleccionar al menos un registro para realizar la acción.");
                }
            },

            onDeleteAU: function (indexs) {
                return new Promise(function (resolve) {
                    const errores = [];
                    const oTable = sap.ui.getCore().byId("idAUTable");
                    let recursiva = async function (j, model) {
                        if (j === model.length) {
                            if (errores.length > 0) {
                                resolve({ state: false, errores: errores });
                            } else {
                                resolve({ state: true });
                            }
                        } else {
                            const object = oTable.getSelectedContexts()[j].getObject();
                            const path = this.getView().getModel().createKey("/ROLES_USUARIOS", {
                                ID_ROLESXUSUARIO: object.ID_ROLESXUSUARIO
                            });
                            const response = await this.onDeleteService(path);
                            if (!response.state) {
                                errores.push({ Error: response.msg });
                            }
                            j++;
                            recursiva(j, indexs);
                        }
                    }.bind(this);
                    recursiva(0, indexs);
                }.bind(this));
            },

            onRefreshAUEdit: function () {
                const oModelAUP = this.getView().getModel("oModelAUP");
                const oModelUsuarios = this.getView().getModel("oModelUsuarios");
                this.onBusyDialog("open");
                this.getUsuariosRol(this.rolId).then(function (responseAU) {
                    this.onBusyDialog("close");
                    if (responseAU.state) {
                        oModelAUP.setData(responseAU.rsp);
                        oModelAUP.refresh();

                        oModelUsuarios.setData(responseAU.rsp);
                        oModelUsuarios.refresh();
                    }
                }.bind(this));
            },

            getNodoPerfil: function (perfilId) {
                return new Promise(
                    function resolver(resolve) {
                        let filters = [new Filter({
                            path: "ID_PERFILES",
                            operator: sap.ui.model.FilterOperator.EQ,
                            value1: perfilId
                        })];
                        this.getView().getModel().read("/NODOS_PERFILES", {
                            filters: filters,
                            urlParameters: {
                                "$expand": "perfilToNodo"
                            },
                            success: function (oResult) {
                                resolve({
                                    state: true,
                                    rsp: oResult.results
                                });
                            }.bind(this),
                            error: function (oError) {
                                resolve({
                                    state: false,
                                    msg: oError.responseText
                                });
                            }.bind(this)
                        })
                    }.bind(this));
            },

            getUsuarioPerfil: function (perfilId) {
                return new Promise(
                    function resolver(resolve) {
                        let filters = [new Filter({
                            path: "ID_PERFILES",
                            operator: sap.ui.model.FilterOperator.EQ,
                            value1: perfilId
                        })];
                        this.getView().getModel().read("/PERFILES_USUARIOS", {
                            filters: filters,
                            urlParameters: {
                                "$expand": "perfilToUsuario"
                            },
                            success: function (oResult) {
                                resolve({
                                    state: true,
                                    rsp: oResult.results
                                });
                            }.bind(this),
                            error: function (oError) {
                                resolve({
                                    state: false,
                                    msg: oError.responseText
                                });
                            }.bind(this)
                        })
                    }.bind(this));
            },

            getTipoDocumentoRol: function (rolId) {
                return new Promise(
                    function resolver(resolve) {
                        let filters = [new Filter({
                            path: "ID_ROLES",
                            operator: sap.ui.model.FilterOperator.EQ,
                            value1: rolId
                        })];
                        this.getView().getModel().read("/ROLES_TIPO_DOCUMENTO", {
                            filters: filters,
                            urlParameters: {
                                "$expand": "rolesToTipoDocumento"
                            },
                            success: function (oResult) {
                                resolve({
                                    state: true,
                                    rsp: oResult.results
                                });
                            }.bind(this),
                            error: function (oError) {
                                resolve({
                                    state: false,
                                    msg: oError.responseText
                                });
                            }.bind(this)
                        })
                    }.bind(this));
            },

            getUsuariosRol: function (rolId) {
                return new Promise(
                    function resolver(resolve) {
                        let filters = [new Filter({
                            path: "ID_ROLES",
                            operator: sap.ui.model.FilterOperator.EQ,
                            value1: rolId
                        })];
                        this.getView().getModel().read("/ROLES_USUARIOS", {
                            filters: filters,
                            urlParameters: {
                                "$expand": "rolesToUsuario"
                            },
                            success: function (oResult) {
                                resolve({
                                    state: true,
                                    rsp: oResult.results
                                });
                            }.bind(this),
                            error: function (oError) {
                                resolve({
                                    state: false,
                                    msg: oError.responseText
                                });
                            }.bind(this)
                        })
                    }.bind(this));
            },

            updateFinishedRolUsuario: function (oEvent) {
                let total = oEvent.getParameter('total');
                this.getView().byId("titleRolesUsuario").setText("Registros (" + total + ")");
            },

            onAddRol: function () {
                this.getOwnerComponent().getRouter().navTo("CreateRol");
            },

            onAddPerfil: function () {
                this.getOwnerComponent().getRouter().navTo("CreatePerfil");
            },

            validarPerfilEdit: function () {
                let fields = [{
                    id: 'ipNombrePerEdit',
                    type: "ip"
                }, {
                    id: 'ipDescrPerEdit',
                    type: "ip"
                }, {
                    id: 'slEstadoPerEdit',
                    type: "sl"
                }];
                return this.validar(fields);
            },

            validarEdit: function (tipo) {
                let fields = [{
                    id: 'ipNombreRolEdit',
                    type: "ip"
                }, {
                    id: 'ipDescrRolEdit',
                    type: "ip"
                }, {
                    id: 'slEstadoRolEdit',
                    type: "sl"
                }];
                return this.validar(fields);
            },

            onSearchLiveRol: function () {
                const rol = this.getView().byId("ipNombreRolSearch").getValue().trim();
                const estado = this.getView().byId("slEstadoRolSearch").getSelectedKey();
                const oTable = this.getView().byId("idRolTable");

                const filters = [];
                const andFilters = [];

                if (rol !== "") {
                    let filterNombre = new Filter({
                        path: "NOMBRE",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: rol,
                        caseSensitive: false
                    });
                    let filterDescripcion = new Filter({
                        path: "DESCRIPCION",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: rol,
                        caseSensitive: false
                    });

                    andFilters.push(filterNombre);
                    andFilters.push(filterDescripcion);

                    let finalFilters = new sap.ui.model.Filter({
                        filters: andFilters,
                        and: false
                    });
                    filters.push(finalFilters);
                }

                if (estado !== "0") {
                    let filterTipo = new Filter({
                        path: "ESTADO",
                        operator: sap.ui.model.FilterOperator.EQ,
                        value1: estado
                    });
                    filters.push(filterTipo);
                }

                let finalFilter = new sap.ui.model.Filter({
                    filters: filters,
                    and: true
                });
                oTable.getBinding("items").filter(finalFilter, sap.ui.model.FilterType.Application);
            },

            onSearchLivePer: function () {
                const rol = this.getView().byId("ipNombrePerSearch").getValue().trim();
                const estado = this.getView().byId("slEstadoPerSearch").getSelectedKey();
                const oTable = this.getView().byId("idPerfilTable");

                const filters = [];
                const andFilters = [];

                if (rol !== "") {
                    let filterNombre = new Filter({
                        path: "NOMBRE",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: rol,
                        caseSensitive: false
                    });
                    let filterDescripcion = new Filter({
                        path: "DESCRIPCION",
                        operator: sap.ui.model.FilterOperator.Contains,
                        value1: rol,
                        caseSensitive: false
                    });

                    andFilters.push(filterNombre);
                    andFilters.push(filterDescripcion);

                    let finalFilters = new sap.ui.model.Filter({
                        filters: andFilters,
                        and: false
                    });
                    filters.push(finalFilters);
                }

                if (estado !== "0") {
                    let filterTipo = new Filter({
                        path: "ESTADO",
                        operator: sap.ui.model.FilterOperator.EQ,
                        value1: estado
                    });
                    filters.push(filterTipo);
                }

                let finalFilter = new sap.ui.model.Filter({
                    filters: filters,
                    and: true
                });
                oTable.getBinding("items").filter(finalFilter, sap.ui.model.FilterType.Application);
            },

            formatterState: function (sValue) {
                return sValue === "Activo" || sValue === "1"
                    ? "Success"
                    : "Error";
            }
        });
    });

