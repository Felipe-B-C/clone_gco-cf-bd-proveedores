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

        return Controller.extend("com.gasco.bd.rolperfil.app.controller.CreatePerfil", {

            onInit: function () {
                this._oRouter = UIComponent.getRouterFor(this);
                this._oRouter.getRoute("CreatePerfil").attachPatternMatched(this._onRouteMatched, this);
            },

            _onRouteMatched: function () {
                this.cleanFields();

                const oModelNP = new JSONModel([]);
                this.getView().setModel(oModelNP, "oModelNP");

                const oModelAUN = new JSONModel([]);
                this.getView().setModel(oModelAUN, "oModelAUN");

                const oModelArray = new JSONModel([]);
                this.getView().setModel(oModelArray, "oModelArray");

                const oModelUsuarios = new JSONModel([]);
                this.getView().setModel(oModelUsuarios, "oModelUsuarios");
            },

            updateFinishedNP: function (oEvent) {
                let total = oEvent.getParameter('total');
                this.getView().byId("titleNP").setText("Registros (" + total + ")");
            },

            updateFinishedAUN: function (oEvent) {
                let total = oEvent.getParameter('total');
                this.getView().byId("titleAUN").setText("Registros (" + total + ")");
            },

            cleanFields: function () {
                this.getView().byId("ipNombrePerfilCrear").setValue().setValueState();
                this.getView().byId("ipDescripcionPerCrear").setValue().setValueState();
            },



            selectedAll: function (oEvent) {
                var valor = oEvent.getSource().getSelected();
                var condicion;
                if (valor) {
                    condicion = true;
                    this.dlgAddRol.getModel("modelSettings").setProperty("/textCheckBoxMulti", "Desmarcar todos");
                } else {
                    condicion = false;
                    this.dlgAddRol.getModel("modelSettings").setProperty("/textCheckBoxMulti", "Marcar todos");
                }
                var grid = sap.ui.getCore().byId("gridContentIdE");
                var gridItems = grid.getContent();
                for (var i = 0; i < gridItems.length; i++) {
                    var idCat = gridItems[i].getBindingContext().getObject().ID_CATEGORIA;
                    var titulo = gridItems[i].getBindingContext().getObject().TITULO;
                    var selected = condicion;
                    var json = {
                        ID_CATEGORIA: idCat,
                        SELECTED: selected,
                        TITULO: titulo
                    };
                    var sSesion = this.getView().getModel("oModelArray").getData();
                    if (sSesion.length > 0) {
                        sSesion.forEach(function (element, index) {
                            if (element.ID_CATEGORIA == idCat) {
                                sSesion.splice(index, 1);
                            } else {
                                sSesion.push(json);
                            }
                        }.bind(this));
                    } else {
                        sSesion.push(json);
                    }
                    this.getView().getModel("oModelArray").refresh();
                    gridItems[i].getItems()[0].getItems()[2].setSelected(condicion);
                }
            },

            onCloseAddPerfil: function () {
                let oModelNP = this.getView().getModel("oModelNP").getData();
                if (oModelNP.length === 0) {
                    this.getView().getModel("oModelArray").setData([]);
                    this.getView().getModel("oModelArray").refresh();
                } else {
                    this.getView().getModel("oModelArray").setData(oModelNP);
                    this.getView().getModel("oModelArray").refresh();
                }
                this.dlgAddRol.close();
            },

            onSaveCreate: function () {
                let nombre = this.getView().byId("ipNombrePerfilCrear").getValue().trim();
                let descripcion = this.getView().byId("ipDescripcionPerCrear").getValue().trim();

                let oModelNP = this.getView().getModel("oModelNP").getData();
                let oModelAUN = this.getView().getModel("oModelAUN").getData();

                if (!this.validarCrear()) {
                    let properties = {
                        ID_PERFILES: 0,
                        DESCRIPCION: descripcion,
                        NOMBRE_PERFIL: nombre,
                        ESTADO: "Activo"
                    };
                    this.onBusyDialog("open");
                    this.createService("Perfiles", properties).then(function (response) {
                        if (response.state) {
                            this.recursivaPortal(oModelNP, response.create.ID_PERFILES).then(function (responsePortal) {
                                if (responsePortal.state) {
                                    this.recursivaAUN(oModelAUN, response.create.ID_PERFILES).then(function (responseAUN) {
                                        if (responseAUN.state) {
                                            this.onBusyDialog("close");
                                            MessageBox.success("Se ha creado el registro con éxito", {
                                                title: "Creación Perfil",
                                                onClose: function (sAction) {
                                                    this.onCancelCreate();
                                                }.bind(this)
                                            });
                                        } else {
                                            this.onBusyDialog("close");
                                            MessageBox.warning(responseAUN.msg, {
                                                title: "Asignación Usuario",
                                                details: responseAUN.errores,
                                                onClose: function (sAction) {
                                                    this.onCancelCreate();
                                                }.bind(this)
                                            });
                                        }
                                    }.bind(this));
                                } else {
                                    this.onBusyDialog("close");
                                    MessageBox.warning(responsePortal.msg, {
                                        title: "Asignación Portal",
                                        details: responsePortal.errores,
                                        onClose: function (sAction) {
                                            this.onCancelCreate();
                                        }.bind(this)
                                    });
                                }
                            }.bind(this));
                        } else {
                            this.onBusyDialog("close");
                            MessageBox.error(response.msg, { title: "Creación Perfil" });
                        }
                    }.bind(this));
                } else {
                    MessageToast.show("Complete todos los campos para continuar.");
                }
            },

            recursivaAUN: function (arr, perfilId) {
                return new Promise(function resolver(resolve) {
                    let errores = [];
                    let recursiva = function (j, model) {
                        if (j === model.length) {
                            if (errores.length > 0) {
                                resolve({ state: false, errores: errores, msg: "Se ha creado el perfil, pero los siguientes accesos de usuario tuvieron problemas en su asignación:" });
                            } else {
                                resolve({ state: true, msg: "OK" });
                            }
                        } else {
                            let properties = {
                                ID_PERFILESXUSUARIO: 0,
                                ID_PERFILES: perfilId,
                                ID_USUARIO: model[j].ID_USUARIO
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

            recursivaPortal: function (arr, perfilId) {
                return new Promise(function resolver(resolve) {
                    let errores = [];
                    let recursiva = function (j, model) {
                        if (j === model.length) {
                            if (errores.length > 0) {
                                resolve({ state: false, errores: errores, msg: "Se ha creado el perfil, pero los siguientes portales tuvieron problemas en su asignación:" });
                            } else {
                                resolve({ state: true, msg: "OK" });
                            }
                        } else {
                            let properties = {
                                ID_NODOSXPERFILES: 0,
                                ID_PERFILES: perfilId,
                                ID_CATEGORIA: model[j].ID_CATEGORIA
                            };
                            this.createService("Nodos_Perfiles", properties).then(function (response) {
                                if (!response.state) {
                                    errores.push({ Nodo: model[j].NODO, motivo: response.msg });
                                }
                                j++;
                                recursiva(j, arr);
                            }.bind(this));
                        }
                    }.bind(this);
                    recursiva(0, arr);
                }.bind(this));
            },

            validarCrear: function () {
                var fields = [{
                    id: 'ipNombrePerfilCrear',
                    type: "ip"
                }, {
                    id: 'ipDescripcionPerCrear',
                    type: "ip"
                }];
                return this.validarView(fields);
            },

            handleClose: function (oEvent) {
                let oItems = oEvent.getParameter('selectedContexts');
                let oModelAUN = this.getView().getModel("oModelAUN");
                let array = [];
                for (const value of oItems) {
                    array.push(value.getObject());
                }
                oModelAUN.setData(array);
                oModelAUN.refresh();
                this.onCloseHandle();
            },

            onSaveLocalPortal: function () {
                let oModelArray = this.getView().getModel("oModelArray").getData();
                this.getView().getModel("oModelNP").setData(oModelArray);
                this.getView().getModel("oModelNP").refresh();
                this.onCloseAddPerfil();
            },

            onDeleteNodoPortal: function () {
                const oTable = this.getView().byId("idNPTable");
                const oItems = oTable.getSelectedItems();

                const oModel = this.getView().getModel("oModelNP");
                const aData = oModel.getData();

                if (oItems.length > 0) {
                    const aIndexes = oItems.map(item => {
                        const sPath = item.getBindingContext("oModelNP").getPath();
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

            onDeleteAccesoNodo: function () {
                const oTable = this.getView().byId("idAUNTable");
                const oItems = oTable.getSelectedItems();

                const oModel = this.getView().getModel("oModelAUN");
                const aData = oModel.getData();

                if (oItems.length > 0) {
                    const aIndexes = oItems.map(item => {
                        const sPath = item.getBindingContext("oModelAUN").getPath();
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

