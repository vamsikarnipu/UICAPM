sap.ui.define([
    "sap/ui/mdc/TableDelegate",
    "project2/delegate/PersonPropertyInfo.delegate",
    "sap/ui/core/Element"
], function (TableDelegate, PersonPropertyInfo, Element) {
    "use strict";

    const PersonTableDelegate = Object.assign({}, TableDelegate);

    /**
     * Fetches property information
     */
    PersonTableDelegate.fetchProperties = function () {
        return Promise.resolve(PersonPropertyInfo);
    };

    /**
     * Updates binding info for the table
     */
    PersonTableDelegate.updateBindingInfo = function (oTable, oBindingInfo) {
        TableDelegate.updateBindingInfo.call(this, oTable, oBindingInfo);

        const oPayload = oTable.getPayload();
        oBindingInfo.path = oPayload.collectionPath || oBindingInfo.path;
        
        // Don't set model if using default model
        if (oPayload.model) {
            oBindingInfo.model = oPayload.model;
        }

        // Add OData V4 parameters
        oBindingInfo.parameters = oBindingInfo.parameters || {};
        oBindingInfo.parameters.$count = true;

        // Optional: Add search capability if FilterBar is used
        const oFilterCtrl = Element.getElementById(oTable.getFilter && oTable.getFilter());
        const sSearch = oFilterCtrl && oFilterCtrl.getSearch ? oFilterCtrl.getSearch() : "";

        if (sSearch) {
            oBindingInfo.parameters.$search = sSearch;
        }

        // Add data received event for logging
        oBindingInfo.events = oBindingInfo.events || {};
        oBindingInfo.events.dataReceived = function (oEvent) {
            const oData = oEvent.getParameter("data");
            if (oData && oData.results) {
                console.log("Data received - rows:", oData.results.length);
            } else if (oData && oData.value) {
                console.log("Data received - rows:", oData.value.length);
            }
        };
    };

    /**
     * Gets filters from the table
     */
    PersonTableDelegate.getFilters = function () {
        return TableDelegate.getFilters.apply(this, arguments);
    };

    /**
     * Gets the payload from table configuration
     */
    PersonTableDelegate.getPayload = function (oTable) {
        const oDelegateConfig = oTable.getDelegate();
        return oDelegateConfig && oDelegateConfig.payload ? 
            oDelegateConfig.payload : {};
    };

    return PersonTableDelegate;
});
 