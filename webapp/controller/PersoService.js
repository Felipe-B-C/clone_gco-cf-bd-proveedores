sap.ui.define(["jquery.sap.global"],
    function (jQuery) {
        "use strict";
        let oPersoService = {
            getPersData: function () {
                let oDeferred = jQuery.Deferred();
                let sJSON = window.localStorage.getItem("biblioteca") || "{}";
                let oBundle = JSON.parse(sJSON);
                oDeferred.resolve(oBundle);
                return oDeferred.promise();
            },

            setPersData: function (oBundle) {
                let oDeferred = jQuery.Deferred();
                oDeferred.resolve();
                return oDeferred.promise();
            }
        };
        return oPersoService;
    }, /* bExport= */ true);