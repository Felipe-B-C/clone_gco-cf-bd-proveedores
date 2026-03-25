sap.ui.define([
    "com/gasco/bd/rolperfil/app/controller/BaseController",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/export/Spreadsheet",
    "sap/m/MessageToast",
    "sap/ui/core/UIComponent"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, MessageBox, JSONModel, Filter, FilterOperator, Spreadsheet, MessageToast, UIComponent) {
        "use strict";

        return Controller.extend("com.gasco.bd.rolperfil.app.controller.CreateRol", {

            onInit: function () {
                this._oRouter = UIComponent.getRouterFor(this);
                this._oRouter.getRoute("CreateRol").attachPatternMatched(this._onRouteMatched, this);
            },

            _onRouteMatched: function () {
                this.cleanFields();

                const oModelCTDR = new JSONModel([]);
                this.getView().setModel(oModelCTDR, "oModelCTDR");

                const oModelUsuarios = new JSONModel([]);
                this.getView().setModel(oModelUsuarios, "oModelUsuarios");

                const oModelArray = new JSONModel([]);
                this.getView().setModel(oModelArray, "oModelArray");
            },

            updateFinishedTDR: function (oEvent) {
                let total = oEvent.getParameter('total');
                this.getView().byId("titleTDR").setText("Registros (" + total + ")");
            },

            updateFinishedAUR: function (oEvent) {
                let total = oEvent.getParameter('total');
                this.getView().byId("titleAUR").setText("Registros (" + total + ")");
            },

            cleanFields: function () {
                this.getView().byId("ipNombreRolCrear").setValue().setValueState();
                this.getView().byId("slAccionRolCrear").setSelectedItems().setValueState();
                this.getView().byId("ipDescripcionRolCrear").setValue().setValueState();
            },

            onSaveCreate: function () {
                let nombre = this.getView().byId("ipNombreRolCrear").getValue().trim();
                let acciones = this.getView().byId("slAccionRolCrear").getSelectedItems();
                let descripcion = this.getView().byId("ipDescripcionRolCrear").getValue().trim();
                let oModelCTDR = this.getView().getModel("oModelCTDR").getData();
                let oModelUsuarios = this.getView().getModel("oModelUsuarios").getData();

                if (!this.validarCrear()) {
                    let properties = {
                        ID_ROLES: 0,
                        DESCRIPCION: descripcion,
                        NOMBRE: nombre,
                        ESTADO: "Activo"
                    };
                    this.onBusyDialog("open");
                    this.createService("Roles", properties).then(function (response) {
                        if (response.state) {
                            this.recursivaRol(acciones, response.create.ID_ROLES).then(function (responseAcciones) {
                                if (responseAcciones.state) {
                                    this.recursivaTD(oModelCTDR, response.create.ID_ROLES).then(function (responseTD) {
                                        if (responseTD.state) {
                                            this.recursivaAUR(oModelUsuarios, response.create.ID_ROLES).then(function (responseAUR) {
                                                if (responseAUR.state) {
                                                    this.onBusyDialog("close");
                                                    MessageBox.success("Se ha creado el registro con éxito", {
                                                        title: "Creación Rol",
                                                        onClose: function (sAction) {
                                                            this.onCancelCreate();
                                                        }.bind(this)
                                                    });
                                                } else {
                                                    this.onBusyDialog("close");
                                                    MessageBox.warning(responseAUR.msg, {
                                                        title: "Asignación Usuario",
                                                        details: responseAUR.errores,
                                                        onClose: function (sAction) {
                                                            this.onCancelCreate();
                                                        }.bind(this)
                                                    });
                                                }
                                            }.bind(this));
                                        } else {
                                            this.onBusyDialog("close");
                                            MessageBox.warning(responseTD.msg, {
                                                title: "Asignación Tipo Documento",
                                                details: responseTD.errores,
                                                onClose: function (sAction) {
                                                    this.onCancelCreate();
                                                }.bind(this)
                                            });
                                        }
                                    }.bind(this));
                                } else {
                                    this.onBusyDialog("close");
                                    MessageBox.warning(responseAcciones.msg, {
                                        title: "Asignación Permisos",
                                        details: responseAcciones.errores
                                    });
                                }
                            }.bind(this));
                        } else {
                            this.onBusyDialog("close");
                            MessageBox.error(response.msg, { title: "Creación Rol" });
                        }
                    }.bind(this));

                } else {
                    MessageToast.show("Complete todos los campos para continuar.");
                }
            },

            recursivaAUR: function (arr, rolId) {
                return new Promise(function resolver(resolve) {
                    let errores = [];
                    let recursiva = function (j, model) {
                        if (j === model.length) {
                            if (errores.length > 0) {
                                resolve({ state: false, errores: errores, msg: "Se ha creado el rol, pero los siguientes accesos de usuario tuvieron problemas en su asignación:" });
                            } else {
                                resolve({ state: true, msg: "OK" });
                            }
                        } else {
                            let properties = {
                                ID_ROLESXUSUARIO: 0,
                                ID_ROLES: rolId,
                                ID_USUARIO: model[j].ID_USUARIO
                            };
                            this.createService("Roles_Usuarios", properties).then(function (response) {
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

            recursivaTD: function (arr, rolId) {
                return new Promise(function resolver(resolve) {
                    let errores = [];
                    let recursiva = function (j, model) {
                        if (j === model.length) {
                            if (errores.length > 0) {
                                resolve({ state: false, errores: errores, msg: "Se ha creado el rol, pero los siguientes tipo de documento tuvieron problemas en su asignación:" });
                            } else {
                                resolve({ state: true, msg: "OK" });
                            }
                        } else {
                            let properties = {
                                ID_ROLESXTD: 0,
                                ID_ROLES: rolId,
                                ID_TIPO_DOCUMENTO: model[j].ID_TIPO_DOCUMENTO
                            };
                            this.createService("Roles_Tipo_Documento", properties).then(function (response) {
                                if (!response.state) {
                                    errores.push({ TipoDocumento: model[j].TIPO_DOCUMENTO, motivo: response.msg });
                                }
                                j++;
                                recursiva(j, arr);
                            }.bind(this));
                        }
                    }.bind(this);
                    recursiva(0, arr);
                }.bind(this));
            },

            recursivaRol: function (arr, rolId) {
                return new Promise(function resolver(resolve) {
                    let errores = [];
                    let recursiva = function (j, model) {
                        if (j === model.length) {
                            if (errores.length > 0) {
                                resolve({ state: false, errores: errores, msg: "Se ha creado el rol, pero los siguientes permisos tuvieron problemas en su asignación:" });
                            } else {
                                resolve({ state: true, msg: "OK" });
                            }
                        } else {
                            let properties = {
                                ID_ROLESXACCIONES: 0,
                                ID_ROLES: rolId,
                                ID_ACCION: model[j].getBindingContext().getObject().ID_ACCION
                            };
                            this.createService("Roles_Acciones", properties).then(function (response) {
                                if (!response.state) {
                                    errores.push({ rol: model[j].getBindingContext().getObject().NOMBRE, motivo: response.msg });
                                }
                                j++;
                                recursiva(j, arr);
                            }.bind(this));
                        }
                    }.bind(this);
                    recursiva(0, arr);
                }.bind(this));
            },

            validarCrear: function (tipo) {
                var fields = [{
                    id: 'ipNombreRolCrear',
                    type: "ip"
                }, {
                    id: 'slAccionRolCrear',
                    type: "mp"
                }, {
                    id: 'ipDescripcionRolCrear',
                    type: "ip"
                }];
                return this.validarView(fields);
            },

            handleClose: function (oEvent) {
                let oItems = oEvent.getParameter('selectedContexts');
                let oModelUsuarios = this.getView().getModel("oModelUsuarios");
                let array = [];
                for (const value of oItems) {
                    array.push(value.getObject());
                }
                oModelUsuarios.setData(array);
                oModelUsuarios.refresh();
                this.onCloseHandle();
            },

            onCloseAddTP: function () {
                let oModelCTDR = this.getView().getModel("oModelCTDR").getData();
                if (oModelCTDR.length === 0) {
                    this.getView().getModel("oModelArray").setData([]);
                    this.getView().getModel("oModelArray").refresh();
                } else {
                    this.getView().getModel("oModelArray").setData(oModelCTDR);
                    this.getView().getModel("oModelArray").refresh();
                }
                this.oViewTipoDocumentoRol.close();
            },

            onSaveLocalTD: function () {
                let oModelArray = this.getView().getModel("oModelArray").getData();
                this.getView().getModel("oModelCTDR").setData(oModelArray);
                this.getView().getModel("oModelCTDR").refresh();
                this.onCloseAddTP();
            },

            onDeleteTipoDocumento: function () {
                const oTable = this.getView().byId("idTDRTable");
                const oItems = oTable.getSelectedItems();

                const oModel = this.getView().getModel("oModelCTDR");
                const aData = oModel.getData();

                if (oItems.length > 0) {
                    const aIndexes = oItems.map(item => {
                        const sPath = item.getBindingContext("oModelCTDR").getPath();
                        return parseInt(sPath.split("/")[1], 10);
                    });
                    aIndexes.sort((a, b) => b - a).forEach(iIndex => {
                        aData.splice(iIndex, 1);
                    });
                    oModel.setData(aData);
                    oTable.removeSelections(true);
                    oModel.refresh();
                } else {
                    MessageToast.show("Debe seleccionar al menos un registro para realizar la acción.");
                }
            },

            onDeleteAccesoUsuario: function () {
                const oTable = this.getView().byId("idAURTable");
                const oItems = oTable.getSelectedItems();

                const oModel = this.getView().getModel("oModelUsuarios");
                const aData = oModel.getData();

                if (oItems.length > 0) {
                    const aIndexes = oItems.map(item => {
                        const sPath = item.getBindingContext("oModelUsuarios").getPath();
                        return parseInt(sPath.split("/")[1], 10);
                    });
                    aIndexes.sort((a, b) => b - a).forEach(iIndex => {
                        aData.splice(iIndex, 1);
                    });
                    oModel.setData(aData);
                    oTable.removeSelections(true);
                    oModel.refresh();
                } else {
                    MessageToast.show("Debe seleccionar al menos un registro para realizar la acción.");
                }
            },

            onCancelCreate: function () {
                this.oRouter = this.getOwnerComponent().getRouter();
                this.oRouter.navTo("RouteMain");
            }
        });
    });

