sap.ui.define([
    "sap/ui/mdc/FilterBarDelegate",
    "sap/ui/mdc/FilterField"
], function (BaseFilterBarDelegate, FilterField) {
    "use strict";

    const PersonFilterBarDelegate = Object.assign({}, BaseFilterBarDelegate);

    PersonFilterBarDelegate.addItem = function (oFilterBar, sPropertyName, mPropertyBag) {
        // Derive simple type from metadata if available
        let sDataType = "sap.ui.model.type.String";
        try {
            const oModel = oFilterBar.getModel();
            const oMetaModel = oModel && oModel.getMetaModel && oModel.getMetaModel();
            if (oMetaModel) {
                const oProp = oMetaModel.getObject("/Persons/" + sPropertyName);
                const sEdmType = oProp && oProp.$Type;
                if (sEdmType === "Edm.Int16" || sEdmType === "Edm.Int32" || sEdmType === "Edm.Int64" || sEdmType === "Edm.Decimal") {
                    sDataType = "sap.ui.model.type.Integer";
                } else if (sEdmType === "Edm.Boolean") {
                    sDataType = "sap.ui.model.type.Boolean";
                } else if (sEdmType === "Edm.Date" || sEdmType === "Edm.DateTimeOffset") {
                    sDataType = "sap.ui.model.type.Date";
                }
            }
        } catch (e) { /* ignore */ }

        return Promise.resolve(new FilterField({
            label: sPropertyName
                .replace(/([A-Z])/g, " $1")
                .replace(/^./, function (str) { return str.toUpperCase(); })
                .trim(),
            propertyKey: sPropertyName,
            conditions: "{$filters>/conditions/" + sPropertyName + "}",
            dataType: sDataType
        }));
    };

    PersonFilterBarDelegate.fetchProperties = function (oFilterBar) {
        const oModel = (oFilterBar && oFilterBar.getModel && oFilterBar.getModel());
        if (!oModel) {
            return Promise.resolve([]);
        }

        const oMetaModel = oModel.getMetaModel();
        const sCollectionPath = "/Persons".replace(/^\//, "");
        return oMetaModel.requestObject(`/${sCollectionPath}/$Type`)
            .then(function (sEntityTypePath) {
                return oMetaModel.requestObject(`/${sEntityTypePath}/`);
            })
            .then(function (oEntityType) {
                const aProps = [];
                Object.keys(oEntityType).forEach(function (sName) {
                    if (sName.startsWith("$")) { return; }
                    const oP = oEntityType[sName];
                    if (oP.$kind === "Property" || !oP.$kind) {
                        aProps.push({
                            name: sName,
                            path: sName,
                            label: sName,
                            typeConfig: null,
                            required: false,
                            filterable: true,
                            maxConditions: -1
                        });
                    }
                });
                return aProps;
            })
            .catch(function () { return []; });
    };

    return PersonFilterBarDelegate;
});


