sap.ui.define([
    "sap/ui/mdc/TableDelegate",
    "sap/ui/mdc/table/Column",
    "sap/m/Text",
    "project4/delegate/PersonPropertyInfo"
], function (TableDelegate, Column, Text, PersonPropertyInfo) {
    "use strict";

    const PersonTableDelegate = Object.assign({}, TableDelegate);

    PersonTableDelegate.fetchProperties = function (oTable) {
        console.log("[Delegate] fetchProperties called");
        return Promise.resolve(PersonPropertyInfo);
    };

    PersonTableDelegate.addItem = function (oTable, sPropertyKey) {
        console.log("[Delegate] addItem called for:", sPropertyKey);
        
        const oPropertyInfo = PersonPropertyInfo.find(p => p.key === sPropertyKey);
        if (!oPropertyInfo) {
            return Promise.reject("Property not found");
        }

        const sId = oTable.getId() + "--col-" + sPropertyKey;
        return Promise.resolve(
            new Column(sId, {
                propertyKey: oPropertyInfo.key,
                header: oPropertyInfo.label,
                template: new Text({
                    text: "{" + oPropertyInfo.path + "}"
                })
            })
        );
    };

    PersonTableDelegate.updateBindingInfo = function (oTable, oBindingInfo) {
        TableDelegate.updateBindingInfo.call(this, oTable, oBindingInfo);
        oBindingInfo.path = oTable.getPayload().bindingPath;
    };

    return PersonTableDelegate;
});