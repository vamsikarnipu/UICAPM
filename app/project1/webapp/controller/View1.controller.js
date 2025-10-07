sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], function (Controller, JSONModel) {
    "use strict";

    return Controller.extend("project1.controller.View1", {
        onInit: function () {
            var oODataModel = this.getView().getModel(); // Default model

            if (!oODataModel) {
                console.error("OData model not found. Make sure it's defined in manifest.json or Component.js.");
                return;
            }

            var oBinding = oODataModel.bindList("/Persons");

            oBinding.requestContexts().then(function (aContexts) {
                var aData = aContexts.map(function (oContext) {
                    return oContext.getObject();
                });

                var oJsonModel = new JSONModel(aData);
                this.getView().setModel(oJsonModel, "personsJSON");
            }.bind(this));
        }
    });
});
