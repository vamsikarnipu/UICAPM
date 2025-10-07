sap.ui.define([
    "sap/ui/mdc/TableDelegate",
    "sap/m/Text",
    "sap/ui/core/Element",
    "project1/model/metadata/PersonsPropertyInfo",
    "sap/ui/mdc/table/Column"
], function (TableDelegate, Text, Element, PersonsPropertyInfo, Column) {
    "use strict";

    const PersonsTableDelegate = Object.assign({}, TableDelegate);

    PersonsTableDelegate.fetchProperties = async function () {
        return PersonsPropertyInfo;
    };

    const _createColumn = function (propertyInfo, table) {
        const name = propertyInfo.key;
        const id = table.getId() + "---col-" + name;
        const column = Element.getElementById(id);

        return column ?? new Column(id, {
            propertyKey: name,
            header: propertyInfo.label,
            template: new Text({
                text: {
                    path: "personsJSON>" + name,
                    type: propertyInfo.dataType
                }
            })
        });
    };

    PersonsTableDelegate.addItem = async function (table, propertyKey) {
        const propertyInfo = PersonsPropertyInfo.find(function (p) {
            return p.key === propertyKey;
        });
        return _createColumn(propertyInfo, table);
    };

    PersonsTableDelegate.updateBindingInfo = function (table, bindingInfo) {
        TableDelegate.updateBindingInfo.call(PersonsTableDelegate, table, bindingInfo);
        bindingInfo.path = (table.getPayload()).bindingPath;
        bindingInfo.templateShareable = true;
    };

    return PersonsTableDelegate;
});