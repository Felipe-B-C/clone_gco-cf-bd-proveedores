sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/export/Spreadsheet",
    "com/gasco/bd/rolperfil/app/controller/PersoService",
    'sap/m/TablePersoController',
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, MessageBox, Filter, Spreadsheet, PersoService, TablePersoController, JSONModel, MessageToast) {
        "use strict";

        return Controller.extend("com.gasco.bd.rolperfil.app.controller.BaseController", {

            getOdataServiceExpand: function (table, filters, expand) {
                return new Promise(
                    function resolver(resolve) {
                        this.getOwnerComponent().getModel().read("/" + table, {
                            filters: filters,
                            urlParameters: {
                                "$expand": expand
                            },
                            success: function (oResults) {
                                resolve({
                                    state: true,
                                    rsp: oResults.results
                                });
                            }.bind(this),
                            error: function (oError) {
                                resolve({
                                    state: false,
                                    msg: oError.responseText
                                });
                            }.bind(this)
                        });
                    }.bind(this));
            },

            getOdataService: function (table, filters) {
                return new Promise(
                    function resolver(resolve) {
                        this.getOwnerComponent().getModel().read("/" + table, {
                            filters: filters,
                            success: function (oResults) {
                                resolve({
                                    state: true,
                                    rsp: oResults.results
                                });
                            }.bind(this),
                            error: function (oError) {
                                resolve({
                                    state: false,
                                    msg: oError.responseText
                                });
                            }.bind(this)
                        });
                    }.bind(this));
            },

            onDeleteService: function (path) {
                return new Promise(function (resolve) {
                    this.getOwnerComponent().getModel().remove(path, {
                        success: function () {
                            resolve({ state: true, msg: "OK" });
                        }.bind(this),
                        error: function (oError) {
                            resolve({ state: false, msg: oError.responseText });
                        }.bind(this)
                    });
                }.bind(this));
            },

            _onDataLoaded: function (table) {
                if (!this._oTablePersonControl) {
                    this._oTablePersonControl = new TablePersoController({
                        table: this.getView().byId(table),
                        componentName: ("com.gasco.bd.rolperfil.app"),
                        persoService: PersoService
                    }).activate();
                }
            },

            _onDataLoadedPerfil: function (table) {
                if (!this._oTablePersonControlPerfil) {
                    this._oTablePersonControlPerfil = new TablePersoController({
                        table: this.getView().byId(table),
                        componentName: ("com.gasco.bd.rolperfil.app"),
                        persoService: PersoService
                    }).activate();
                }
            },

            getListaNodos: function (id) {
                return new Promise(
                    function resolver(resolve) {
                        const path = jQuery.sap.getModulePath("com.gasco.bd.rolperfil.app");
                        const url = path + "/servicesTD/getListaNodos";
                        $.ajax({
                            url: url,
                            method: "GET",
                            headers: { "Content-Type": "application/json" },
                            success: function (oResult) {
                                resolve({
                                    state: true,
                                    rsp: oResult
                                });
                            },
                            error: function (oError) {
                                resolve({
                                    state: false,
                                    msg: oError.responseText
                                });
                            }
                        });
                    }.bind(this));
            },

            getTipoDocumento: function (filter) {
                return new Promise(
                    function resolver(resolve) {
                        this.getOwnerComponent().getModel().read("/Tipo_Documento", {
                            filters: filter,
                            success: function (oResult) {
                                if (oResult.results.length > 0) {
                                    resolve({
                                        state: 1,
                                        arr: oResult.results
                                    });
                                } else {
                                    resolve({
                                        state: 2,
                                        msg: "No se han encontrado más nodos para la ruta seleccionada."
                                    });
                                }
                            }.bind(this),
                            error: function (oError) {
                                resolve({
                                    state: 3,
                                    msg: oError.responseText
                                });
                            }.bind(this)
                        })
                    }.bind(this));
            },

            getCategoria: function (filter) {
                return new Promise(
                    function resolver(resolve) {
                        this.getOwnerComponent().getModel().read("/Categoria", {
                            filters: filter,
                            success: function (oResult) {
                                if (oResult.results.length > 0) {
                                    resolve({
                                        state: 1,
                                        arr: oResult.results
                                    });
                                } else {
                                    resolve({
                                        state: 2,
                                        msg: "No se han encontrado más nodos para la ruta seleccionada."
                                    });
                                }
                            }.bind(this),
                            error: function (oError) {
                                resolve({
                                    state: 3,
                                    msg: oError.responseText
                                });
                            }.bind(this)
                        })
                    }.bind(this));
            },

            handleSearch: function (oEvent) {
                let andFilters = [];
                let oValue = oEvent.getParameter("value");
                if (oValue) {
                    andFilters = new Filter({
                        filters: [
                            new Filter(
                                { path: "NOMBRE", operator: sap.ui.model.FilterOperator.Contains, value1: oValue, caseSensitive: false }
                            ),
                            new Filter(
                                { path: "APELLIDO", operator: sap.ui.model.FilterOperator.Contains, value1: oValue, caseSensitive: false }
                            ),
                            new Filter(
                                { path: "CORREO", operator: sap.ui.model.FilterOperator.Contains, value1: oValue, caseSensitive: false }
                            )
                        ],
                        and: false
                    });
                }
                sap.ui.getCore().byId("listaRegistrosUser").getBinding("items").filter(andFilters);
            },

            startedEventFolderEstructura: function () {

            },

            formaterIconE: function (tipo) {
                var icono;
                switch (tipo) {
                    case 1:
                        icono = "sap-icon://curriculum"
                        break;
                    case 2:
                        icono = "sap-icon://folder-blank"
                        break;
                    case 3:
                        icono = "sap-icon://document-text"
                        break;
                }
                return icono;
            },

            formaterIconTDE: function (tipo) {
                var icono;
                switch (tipo) {
                    case "Dinámico":
                        icono = "sap-icon://activity-items"
                        break;
                }
                return icono;
            },

            setSelectedCheckBox: function () {
                var box = sap.ui.getCore().byId("gridContentIdE").getContent();
                box.forEach(function (element) {
                    element.getItems()[0].getItems()[2].setSelected(false);
                }.bind(this));
                var sSession = this.getView().getModel("oModelArray").getData();
                var todos = 0;
                for (var j = 0; j < box.length; j++) {
                    var idCat = sap.ui.getCore().byId("gridContentIdE").getContent()[j].getBindingContext().getObject().ID_CATEGORIA;
                    sSession.forEach(function (element) {
                        if (element.ID_CATEGORIA === idCat) {
                            todos++;
                            box[j].getItems()[0].getItems()[2].setSelected(true);
                            //box[j].getItems()[0].getItems()[2].setEnabled(false);
                        }
                    }.bind(this));
                }
                var cant = box.length
                if (todos === cant) {
                    this.dlgAddRol.getModel("modelSettings").setProperty("/selectedCheckBox", true);
                    this.dlgAddRol.getModel("modelSettings").setProperty("/textCheckBoxMulti", "Desmarcar todos");
                } else {
                    this.dlgAddRol.getModel("modelSettings").setProperty("/selectedCheckBox", false);
                    this.dlgAddRol.getModel("modelSettings").setProperty("/textCheckBoxMulti", "Marcar todos");
                }
            },

            finishedEventFolderEstructura: function () {
                var idPadre = sap.ui.getCore().byId("gridContentIdE").getContent();
                if (idPadre.length > 0) {
                    idPadre = idPadre[0].getBindingContext().getObject().ID_PADRE;
                }
                this._idNodoPadreOri = idPadre;
                if (idPadre === 0) {
                    var modelLinks = new JSONModel([]);
                    this.dlgAddRol.setModel(modelLinks, "modelLinksE");
                    this.dlgAddRol.getModel("modelSettings").setProperty("/visibleButonMultiSelect", false);
                    this.dlgAddRol.getModel("modelSettings").setProperty("/selectedCheckBox", false);
                    this.dlgAddRol.getModel("modelSettings").setProperty("/textCheckBoxMulti", "Marcar todos");

                } else if (idPadre !== 0) {
                    this.dlgAddRol.getModel("modelSettings").setProperty("/visibleButonMultiSelect", true);
                    this.dlgAddRol.getModel("modelSettings").setProperty("/selectedCheckBox", false);
                    this.dlgAddRol.getModel("modelSettings").setProperty("/textCheckBoxMulti", "Marcar todos");
                }
                this.setSelectedCheckBox();
                this.onClicksNodos();
            },

            onClicksNodos: function () {
                var box = sap.ui.getCore().byId("gridContentIdE").getContent();
                for (var i = 0; i < box.length; i++) {
                    if (box[i].getItems()[0].getItems()[0].aDelegates.length === 0) {
                        box[i].getItems()[0].getItems()[0].addEventDelegate({
                            ondblclick: function (sValue) {
                                this.openCarpetaE(sValue);
                            }.bind(this)
                        });
                    }
                }
            },

            openCarpetaE: function (oEvent) {
                this.onBusyDialog("open");
                sap.ui.getCore().byId("idSearchE").setVisible(true);
                var id = oEvent.srcControl.sId;

                var oButton = sap.ui.getCore().byId(id);
                this.bindingEditar = oEvent.srcControl.getBindingContext();

                this._filterIdTD = "";
                var tipoSeleccion = this.bindingEditar.getObject().ID_TIPO;
                if (tipoSeleccion === 3) {
                    this.onBusyDialog("close");
                } else {
                    sap.ui.getCore().byId("idSearchE").setVisible(true);
                    sap.ui.getCore().byId("idSearchE").setValue().setValueState("None");
                    var idPadre = this.bindingEditar.getObject().ID_PADRE;
                    var filterId = this.bindingEditar.getObject().ID_CATEGORIA;
                    this.tipoGlobal = this.bindingEditar.getObject().ID_TIPO;
                    var tipo = this.bindingEditar.getObject().ID_TIPO;
                    var gridTD = sap.ui.getCore().byId("gridContentIdTDE");
                    gridTD.setVisible(this._flag);
                    this._flag = false;

                    var url = "/GESTOR_DOCUMENTAL/XSJS/servicesTD.xsjs?cmd=getListaTDNodo&idTd=" + filterId;
                    var ojsonModel = new sap.ui.model.json.JSONModel();
                    ojsonModel.attachRequestCompleted(function (oEvent) {
                        var respuesta = oEvent.getSource().getData();
                        if (respuesta === "false") {
                            var gridTD = sap.ui.getCore().byId("gridContentIdTDE");
                            gridTD.setVisible(false);
                            this._flag = false;
                        }

                        this.onBusyDialog("close");
                        if (respuesta.length > 0) {
                            this._filterIdTD = respuesta;
                            this._flag = true;
                        } else {
                            var gridTD = sap.ui.getCore().byId("gridContentIdTDE");
                            gridTD.setVisible(false);
                            this._flag = false;
                        }
                    }.bind(this));
                    ojsonModel.loadData(url, null, false);
                    this.idPadre = filterId;
                    this.setBreadcrumsLinkE(idPadre);
                    this.setBreadcrumsCurrentLocationTextE(this.bindingEditar.getObject());
                    this.filterGridE(filterId);
                }
            },

            setBreadcrumsLinkE: function (idPadre) {
                var key = idPadre;
                var text = sap.ui.getCore().byId("rutasIdE").getCurrentLocationText();
                var modelLinks = this.dlgAddRol.getModel("modelLinksE");
                modelLinks.getData().push({
                    key: key,
                    text: text
                });
                modelLinks.refresh();
            },

            setBreadcrumsCurrentLocationTextE: function (pos) {
                var text = pos.TITULO;
                sap.ui.getCore().byId("rutasIdE").setCurrentLocationText(text);
            },

            pressLikBackE: function (oEvent) {
                var id = oEvent.getSource().getBindingContext("modelLinksE").getObject().key;
                var path = oEvent.getSource().getBindingContext("modelLinksE").sPath;
                var textFin = oEvent.getSource().getBindingContext("modelLinksE").getObject().text;
                if (id === 0) {
                    sap.ui.getCore().byId("rutasIdE").setCurrentLocationText("Inicio");
                } else {

                    sap.ui.getCore().byId("rutasIdE").setCurrentLocationText(textFin);
                }

                var url = "/GESTOR_DOCUMENTAL/XSJS/servicesTD.xsjs?cmd=getArchivo&idTd=" + id;
                var ojsonModel = new sap.ui.model.json.JSONModel();
                ojsonModel.attachRequestCompleted(function (oEvent) {
                    var respuesta = oEvent.getSource().getData();
                    if (respuesta !== false) {
                        this._filterIdTD = Number(respuesta);
                        this._flag = true;
                    } else {
                        var gridTD = sap.ui.getCore().byId("gridContentIdTDE");
                        gridTD.setVisible(false);
                        this._flag = false;
                    }

                }.bind(this));
                ojsonModel.loadData(url, null, false);

                var deleteRecord = oEvent.getSource().getBindingContext("modelLinksE").getObject();
                var model = this.dlgAddRol.getModel("modelLinksE").getData();
                for (var i = 0; i < model.length; i++) {
                    if (model[i] === deleteRecord) {
                        model.splice(i, model.length); //removing 1 record from i th index.
                        this.dlgAddRol.getModel("modelLinksE").refresh();
                        break;
                    }
                }
                this.filterGridE(id);
            },

            filterGridE: function (id) {
                this.idPadre = id;
                this.idPosicion = id;
                var grid = sap.ui.getCore().byId("gridContentIdE");
                var gridTD = sap.ui.getCore().byId("gridContentIdTDE");
                var filters = [];
                var filters2 = [];
                grid.getBinding("content").filter([], sap.ui.model.FilterType.Application);
                gridTD.getBinding("content").filter([], sap.ui.model.FilterType.Application);

                var filter1 = new Filter({
                    path: "ID_PADRE",
                    operator: sap.ui.model.FilterOperator.EQ,
                    value1: id,
                });

                var filter2 = new Filter({
                    path: "APP",
                    operator: sap.ui.model.FilterOperator.EQ,
                    value1: "Portal",
                });

                var filter3 = new Filter({
                    path: "ID_TIPO",
                    operator: sap.ui.model.FilterOperator.NE,
                    value1: 3,
                });

                filters = [filter1, filter2, filter3];

                var finalFilter = new sap.ui.model.Filter({
                    filters: filters,
                    and: true
                });
                grid.getBinding("content").filter(finalFilter, sap.ui.model.FilterType.Application);

                if (this._flag) {
                    this._filterIdTD.forEach(function (element) {
                        var filterIdTd = new Filter({
                            path: "ID_TIPO_DOCUMENTO",
                            operator: sap.ui.model.FilterOperator.EQ,
                            value1: element.ID_TIPO_DOCUMENTO,
                        });
                        var filterIdNodo = new Filter({
                            path: "ID_NODO",
                            operator: sap.ui.model.FilterOperator.EQ,
                            value1: element.ID_NODO,
                        });
                        filters2.push(filterIdNodo);
                    }.bind(this));
                    var finalFilterTD = new sap.ui.model.Filter({
                        filters: filters2,
                        and: true
                    });
                    gridTD.getBinding("content").filter(finalFilterTD, sap.ui.model.FilterType.Application);
                    gridTD.setVisible(true);
                } else {

                    gridTD.setVisible(false);
                }
            },

            seleccionMultiDelete: function (oEvent) {
                var idCat = oEvent.getSource().getBindingContext().getObject().ID_CATEGORIA;
                var titulo = oEvent.getSource().getBindingContext().getObject().TITULO;
                var selected = oEvent.getSource().getSelected();

                let ruta = "";
                let Breadcrumbs = sap.ui.getCore().byId("rutasIdE");
                for (const value of Breadcrumbs.getLinks()) {
                    ruta = ruta + value.getText() + "/";
                }
                ruta = ruta + Breadcrumbs.getCurrentLocationText();

                var json = {
                    RUTA: ruta,
                    ID_CATEGORIA: idCat,
                    SELECTED: selected,
                    TITULO: titulo,
                    NODO: titulo
                };
                var sSesion = this.getView().getModel("oModelArray").getData();
                if (sSesion.length > 0) {
                    if (selected) {
                        sSesion.push(json);
                    } else {
                        this.dlgAddRol.getModel("modelSettings").setProperty("/selectedCheckBox", false);
                        this.dlgAddRol.getModel("modelSettings").setProperty("/textCheckBoxMulti", "Marcar todos");
                        sSesion.forEach(function (element, index) {
                            if (element.ID_CATEGORIA == idCat) {
                                sSesion.splice(index, 1);
                            }
                        }.bind(this));
                    }
                } else {
                    sSesion.push(json);
                }
                this.getView().getModel("oModelArray").refresh();
            },

            onAddNodoPortal: function (oEvent) {
                this.dlgAddRol = sap.ui.xmlfragment("com.gasco.bd.rolperfil.app.view.fragments.ListNodos", this);
                this.getView().addDependent(this.dlgAddRol);
                this.dlgAddRol.addStyleClass(this.getOwnerComponent().getContentDensityClass());

                this.dlgAddRol.attachAfterClose(function () {
                    this.dlgAddRol.destroy();
                }.bind(this));

                var modelSettings = {
                    "visibleSelection": false,
                    "busy": true,
                    "searchEnabled": false,
                    "selectedButtonsCrud": false,
                    "visibleButonMultiSelect": false,
                    "selectedToggle": false,
                    "selectedCheckBox": false,
                    "enabledButtonAddObjeto": true,
                    "enabledButtonAddContenedor": true,
                    "enabledButtonEditarObjeto": true,
                    "textCheckBoxMulti": "Marcar todos"
                };
                this.dlgAddRol.setModel(new JSONModel([]), "modelSettings");

                var oModelSettings = new JSONModel(modelSettings);
                this.dlgAddRol.setModel(oModelSettings, "modelSettings");
                this.dlgAddRol.open();
            },

            onAddAccesoUsuario: async function () {
                this.oViewAccesoUsuario = sap.ui.xmlfragment("com.gasco.bd.rolperfil.app.view.fragments.ListAccesoUsuario", this);
                this.getView().addDependent(this.oViewAccesoUsuario);
                this.oViewAccesoUsuario.addStyleClass(this.getOwnerComponent().getContentDensityClass());

                let filter = [new Filter({
                    path: "ESTADO",
                    operator: sap.ui.model.FilterOperator.EQ,
                    value1: "Activo"
                })];
                this.onBusyDialog("open");

                let oModelUserRole = new JSONModel([]);
                this.getView().setModel(oModelUserRole, "oModelUserRole");

                let response = await this.getOdataService("Usuario", filter);

                const oModelUsuarios = this.getView().getModel("oModelUsuarios").getData();

                for (const item of response.rsp) {
                    item.Blocked = false;
                    item.Selected = false;

                    for (const selected of oModelUsuarios) {
                        if (selected.ID_USUARIO === item.ID_USUARIO) {
                            item.Blocked = true;
                            item.Selected = true;
                        }
                    }
                }

                this.onBusyDialog("close");
                this.oViewAccesoUsuario.open();
                if (response.state) {
                    oModelUserRole.setSizeLimit(response.rsp.length);
                    oModelUserRole.setData(response.rsp);
                    oModelUserRole.refresh();
                } else {
                    MessageBox.warning(response.msg, {
                        title: "Obtención de datos",
                        styleClass: this.getOwnerComponent().getContentDensityClass()
                    });
                }
            },

            onCloseHandle: function () {
                this.oViewAccesoUsuario.destroy();
            },

            onAddTipoDocumento: async function () {
                this.oViewTipoDocumentoRol = sap.ui.xmlfragment("com.gasco.bd.rolperfil.app.view.fragments.ListTipoDocumento", this);
                this.getView().addDependent(this.oViewTipoDocumentoRol);
                this.oViewTipoDocumentoRol.addStyleClass(this.getOwnerComponent().getContentDensityClass());
                this.oViewTipoDocumentoRol.attachAfterClose(function () {
                    this.oViewTipoDocumentoRol.destroy();
                }.bind(this));

                let oModelLinks = new JSONModel([]);
                this.getView().setModel(oModelLinks, "oModelLinks");

                let oModelCategoria = new JSONModel([]);
                this.getView().setModel(oModelCategoria, "oModelCategoria");

                let oModelTipoDocumento = new JSONModel([]);
                this.getView().setModel(oModelTipoDocumento, "oModelTipoDocumento");

                this.idPadre = 1707;

                let filterPadre = new Filter({
                    path: "ID_PADRE",
                    operator: sap.ui.model.FilterOperator.EQ,
                    value1: 1707
                });
                let filterApp = new Filter({
                    path: "APP",
                    operator: sap.ui.model.FilterOperator.EQ,
                    value1: "Estructura"
                });
                let filter = [filterPadre, filterApp];
                this.onBusyDialog("open");

                let response = await this.getOdataService("Categoria", filter);

                this.onBusyDialog("close");
                this.oViewTipoDocumentoRol.open();
                if (response.state) {
                    oModelCategoria.setSizeLimit(response.rsp.length);
                    oModelCategoria.setData(response.rsp);
                    oModelCategoria.refresh();
                    this.onClicksE();
                } else {
                    MessageBox.warning(response.msg, {
                        title: "Obtención de datos",
                        styleClass: this.getOwnerComponent().getContentDensityClass()
                    });
                }
            },

            onClicksE: function () {
                let box = sap.ui.getCore().byId("gridContentId").getContent();
                for (let i = 0; i < box.length; i++) {
                    if (box[i].getItems()[0].getItems()[0].aDelegates.length === 0) {
                        box[i].getItems()[0].getItems()[0].addEventDelegate({
                            ondblclick: function (sValue) {
                                this.openCarpeta(sValue);
                            }.bind(this)
                        });
                    }
                }
            },

            openCarpeta: function (sValue) {
                this.bindingEditar = sValue.srcControl.getBindingContext("oModelCategoria");
                this.idUpdateVista = this.bindingEditar.getObject().ID_CATEGORIA;
                let tipoSeleccion = this.bindingEditar.getObject().ID_TIPO;
                if (tipoSeleccion !== 3) {
                    let idPadre = this.bindingEditar.getObject().ID_PADRE;
                    let filterId = this.bindingEditar.getObject().ID_CATEGORIA;
                    this.tipoGlobal = this.bindingEditar.getObject().ID_TIPO;
                    this.idPadre = filterId;

                    this.setBreadcrumsLink(idPadre);
                    this.setBreadcrumsCurrentLocationText(this.bindingEditar.getObject());
                    this.filterGrid(filterId);
                }
            },

            setFilterSearch: function (id) {
                let grid = sap.ui.getCore().byId("gridContentId");
                grid.getBinding("content").filter([], sap.ui.model.FilterType.Application);

                let filters = [];
                let filter1 = new Filter({
                    path: "ID_PADRE",
                    operator: sap.ui.model.FilterOperator.EQ,
                    value1: id,
                });
                let filter2 = new Filter({
                    path: "APP",
                    operator: sap.ui.model.FilterOperator.EQ,
                    value1: "Estructura",
                });

                filters = [filter1, filter2];

                let oModelCategoria = this.getView().getModel("oModelCategoria");

                this.getCategoria(filters).then(function (response) {
                    this.onBusyDialog("close");
                    if (response.state === 1) {
                        if (response.arr.length > 100) {
                            oModelCategoria.setSizeLimit(response.arr.length);
                        }
                        oModelCategoria.setData(response.arr);
                        oModelCategoria.refresh();
                        this.onClicksE();
                    } else if (response.state === 3) {
                        MessageBox.error(response.msg, {
                            title: "Obtención de datos",
                            styleClass: this.getOwnerComponent().getContentDensityClass()
                        });
                    } else {
                        oModelCategoria.setData([]);
                        oModelCategoria.refresh();
                    }
                }.bind(this));
            },

            filterGrid: function (id) {
                this.onBusyDialog("open");
                this.idPadre = id;
                this.idPosicion = id;

                let oGridTD = sap.ui.getCore().byId("gridContentIdTDE");
                this.getListaNodos(id).then(function (response) {
                    if (response.state) {
                        let respuesta = response.rsp;
                        if (respuesta.length === 0) {
                            this.setFilterSearch(id);
                            oGridTD.setVisible(false);
                        } else {
                            let filtros = [];
                            respuesta.forEach(function (element) {
                                let filterIdNodo = new Filter({
                                    path: "ID_NODO",
                                    operator: sap.ui.model.FilterOperator.EQ,
                                    value1: element.ID_NODO,
                                });
                                filtros.push(filterIdNodo);
                            }.bind(this));

                            let oModelTipoDocumento = this.getView().getModel("oModelTipoDocumento");
                            this.getTipoDocumento(filtros).then(function (responseTD) {
                                if (responseTD.state === 1) {
                                    let oModelArray = this.getView().getModel("oModelArray").getData();
                                    for (const value of responseTD.arr) {
                                        value.SELECTED = false;
                                        value.ENABLED = true;
                                        for (const selected of oModelArray) {
                                            if (selected.ID_TIPO_DOCUMENTO === value.ID_TIPO_DOCUMENTO) {
                                                value.SELECTED = true;
                                                value.ENABLED = false;
                                            }
                                        }
                                    }
                                    oModelTipoDocumento.setSizeLimit(responseTD.arr.length);
                                    oModelTipoDocumento.setData(responseTD.arr)
                                    oModelTipoDocumento.refresh();
                                    oGridTD.setVisible(true);
                                    this.setFilterSearch(id);
                                    this.onClicksE();
                                } else {
                                    this.setFilterSearch(id);
                                    oGridTD.setVisible(false);
                                    MessageBox.error(responseTD.msg, {
                                        title: "Obtención de tipo documento",
                                        styleClass: this.getOwnerComponent().getContentDensityClass()
                                    });
                                }
                            }.bind(this));
                        }
                    } else {
                        this.setFilterSearch(id);
                        oGridTD.setVisible(false);
                        MessageBox.warning(response.msg, {
                            title: "Obtención de datos",
                            styleClass: this.getOwnerComponent().getContentDensityClass()
                        });
                    }
                }.bind(this));
            },

            setBreadcrumsCurrentLocationText: function (pos) {
                let text = pos.TITULO;
                sap.ui.getCore().byId("rutasId").setCurrentLocationText(text);
            },

            setBreadcrumsLink: function (idPadre) {
                let key = idPadre;
                let text = sap.ui.getCore().byId("rutasId").getCurrentLocationText();
                let oModelLinks = this.getView().getModel("oModelLinks");
                oModelLinks.getData().push({
                    key: key,
                    text: text
                });
                oModelLinks.refresh();
            },

            pressLinkBack: function (oEvent) {
                let id = oEvent.getSource().getBindingContext("oModelLinks").getObject().key;
                let textFin = oEvent.getSource().getBindingContext("oModelLinks").getObject().text;
                if (id === 0) {
                    sap.ui.getCore().byId("rutasId").setCurrentLocationText("Gasco");
                } else {
                    sap.ui.getCore().byId("rutasId").setCurrentLocationText(textFin);
                }
                let deleteRecord = oEvent.getSource().getBindingContext("oModelLinks").getObject();
                let model = this.getView().getModel("oModelLinks").getData();
                for (let i = 0; i < model.length; i++) {
                    if (model[i] === deleteRecord) {
                        model.splice(i, model.length);
                        this.getView().getModel("oModelLinks").refresh();
                        break;
                    }
                }
                this.filterGrid(id);
            },

            selectedItemTD: function (oEvent) {
                let idTD = oEvent.getSource().getBindingContext("oModelTipoDocumento").getObject().ID_TIPO_DOCUMENTO;
                let titulo = oEvent.getSource().getBindingContext("oModelTipoDocumento").getObject().NOMBRE;
                let selected = oEvent.getSource().getSelected();
                let ruta = "";
                let Breadcrumbs = sap.ui.getCore().byId("rutasId");
                for (const value of Breadcrumbs.getLinks()) {
                    ruta = ruta + value.getText() + "/";
                }
                ruta = ruta + Breadcrumbs.getCurrentLocationText();
                let json = {
                    ID_TIPO_DOCUMENTO: idTD,
                    TIPO_DOCUMENTO: titulo,
                    RUTA: ruta,
                    CREATE: true
                };

                let oModelArray = this.getView().getModel("oModelArray");
                if (selected) {
                    oModelArray.getData().push(json);
                    oModelArray.refresh();
                } else {
                    oModelArray.getData().forEach(function (element, index) {
                        if (element.ID_TIPO_DOCUMENTO == idTD) {
                            oModelArray.getData().splice(index, 1);
                            oModelArray.refresh();
                        }
                    }.bind(this));
                }
            },

            formaterEnabled: function (tipo) {
                let icono;
                switch (tipo) {
                    case "Activo":
                        icono = "#f9d66e"
                        break;
                    case "Inactivo":
                        icono = "#a6a4a5"
                        break;
                }
                return icono;
            },

            formaterIcon: function (tipo) {
                let icono;
                switch (tipo) {
                    case 1:
                        icono = "sap-icon://building"
                        break;
                    case 2:
                        icono = "sap-icon://folder-full"
                        break;
                    case 3:
                        icono = "sap-icon://document-text"
                        break;
                }
                return icono;
            },

            createService: function (table, properties) {
                return new Promise(function resolver(resolve) {
                    this.getOwnerComponent().getModel().createEntry("/" + table, {
                        properties: properties,
                        success: function (oResult) {
                            resolve({ state: true, msg: "OK", create: oResult });
                        }.bind(this),
                        error: function (oError) {
                            resolve({ state: false, msg: oError.responseText });
                        }.bind(this)
                    });
                    this.getOwnerComponent().getModel().submitChanges({
                        success: function () { }.bind(this),
                        error: function (oError) {
                            resolve({ state: false, msg: oError.responseText });
                        }.bind(this)
                    });
                }.bind(this));
            },

            updateService: function (path, properties) {
                return new Promise(
                    function resolver(resolve) {
                        this.getView().getModel().update(path, properties, {
                            success: function (data) {
                                resolve({
                                    state: true,
                                    msg: "OK"
                                });
                            }.bind(this),
                            error: function (oError) {n
                                resolve({
                                    state: false,
                                    msg: oError.responseText
                                });
                            }
                        });
                    }.bind(this));
            },

            onPersoButtonPressed: function () {
                if (this._oTablePersonControl) {
                    this._oTablePersonControl.openDialog();
                }
            },

            onPersoButtonPressedPerfil: function () {
                if (this._oTablePersonControlPerfil) {
                    this._oTablePersonControlPerfil.openDialog();
                }
            },

            showFuncionalidadNoDisponible: function () {
                MessageBox.information("Funcionalidad no disponible para esta versión.", {
                    title: "Aviso",
                    actions: [sap.m.MessageBox.Action.OK],
                    emphasizedAction: "OK"
                });
            },

            liveChange: function (oEvent) {
                oEvent.getSource().setValueState("None");
            },

            validarView: function (fields) {
                var error = false;
                for (var i = 0; i < fields.length; i++) {
                    var type = fields[i].type;
                    var input = this.getView().byId(fields[i].id);
                    if (type === "ip") {
                        var value = input.getValue();
                        if (value === "" || value.trim().length === 0) {
                            input.setValueState("Error");
                            error = true;
                        }
                    } else if (type === "sl") {
                        if (input.getSelectedKey().trim() === "") {
                            input.setValueState("Error");
                            error = true;
                        }
                    } else if (type === "dt") {
                        if (input.getDateValue() === null) {
                            input.setValueState("Error");
                            error = true;
                        }
                    } else if (type === "mp") {
                        if (input.getSelectedKeys().length === 0) {
                            input.setValueState("Error");
                            error = true;
                        }
                    } else if (type === "fu") {
                        if (input.getValue() === "") {
                            input.setValueState("Error");
                            error = true;
                        }
                    }
                }
                return error;
            },

            validar: function (fields) {
                var error = false;
                for (var i = 0; i < fields.length; i++) {
                    var type = fields[i].type;
                    var input = sap.ui.getCore().byId(fields[i].id);
                    if (type === "ip") {
                        var value = input.getValue();
                        if (value === "" || value.trim().length === 0) {
                            input.setValueState("Error");
                            error = true;
                        }
                    } else if (type === "sl") {
                        if (input.getSelectedKey().trim() === "") {
                            input.setValueState("Error");
                            error = true;
                        }
                    } else if (type === "dt") {
                        if (input.getDateValue() === null) {
                            input.setValueState("Error");
                            error = true;
                        }
                    } else if (type === "mp") {
                        if (input.getSelectedKeys().length === 0) {
                            input.setValueState("Error");
                            error = true;
                        }
                    } else if (type === "fu") {
                        if (input.getValue() === "") {
                            input.setValueState("Error");
                            error = true;
                        }
                    }
                }
                return error;
            },

            onBusyDialog: function (Accion) {
                if (Accion === "open") {
                    if (!this.oBusyDialog) {
                        this.oBusyDialog = sap.ui.xmlfragment("com.gasco.bd.rolperfil.app.view.fragments.busyDialog", this);
                        this.oBusyDialog.addStyleClass(this.getOwnerComponent().getContentDensityClass());
                    }
                    this.oBusyDialog.open();
                } else {
                    this.oBusyDialog.close();
                }
            },

        });
    });