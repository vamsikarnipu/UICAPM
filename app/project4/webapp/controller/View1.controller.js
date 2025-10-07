sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/mdc/Table",
    "sap/ui/mdc/table/Column",
    "sap/m/Input",
    "project3/delegate/PersonPropertyInfo"
], function (Controller, JSONModel, MessageToast, MessageBox, Filter, Table, Column, Input, PersonPropertyInfo) {
    "use strict";

    return Controller.extend("project3.controller.View1", {
        onInit: function () {
            console.log("=== [Controller] onInit called ===");

            // State model for button enables
            const oStateModel = new JSONModel({
                hasSelected: false,
                hasPendingChanges: false
            });
            this.getView().setModel(oStateModel, "model");

            // ViewState model for Select
            const oViewStateModel = new JSONModel({
                sSelectedEntryType: "Persons"
            });
            this.getView().setModel(oViewStateModel, "viewStateModel");

            // Create and add table programmatically (like friend)
            this._createTable();
        },

        _createTable: function () {
            const oContainer = this.byId("tableContainer");
            const oMainModel = this.getOwnerComponent().getModel("mainModel");  // Named OData V4 like friend

            // Create table like friend's "timesheetTable"
            const oTable = new Table("personTable", {
                autoBindOnInit: true,
                width: "100%",
                p13nMode: ["Column", "Sort"],  // Like friend
                selectionMode: "Multi",
                delegate: {
                    name: "project3/delegate/PersonTableDelegate",
                    payload: {
                        bindingPath: "mainModel>/Persons",  // Named model path like friend
                        entitySet: "Persons"
                    }
                },
                showRowCount: true,
                threshold: 1000,
                enableAutoColumnWidth: true,
                type: "GridTableType",  // Like your XML
                selectionChange: this.onSelectionChange.bind(this)  // Bind events
            });

            // Add to container
            oContainer.addItem(oTable);

            // Build dynamic columns from static info (like friend's helper)
            this._buildDynamicColumns(oTable);

            console.log("[Controller] Table created and added programmatically");
        },

        _buildDynamicColumns: function (oTable) {
            // Like friend's buildDynamicColumns - use static PersonPropertyInfo
            PersonPropertyInfo.forEach((oPropInfo) => {
                const oTemplate = new Input({
                    value: `{mainModel>${oPropInfo.path}}`,  // Named model
                    change: this.onCellChange.bind(this)
                });

                const oColumn = new Column({
                    header: oPropInfo.label,
                    propertyKey: oPropInfo.key,
                    width: "15%",
                    template: oTemplate
                });

                oTable.addColumn(oColumn);
                console.log("[Controller] Added dynamic column:", oPropInfo.key);
            });

            // Rebind to apply
            oTable.rebind();
        },

        // Toolbar Button Handlers (like friend)
        onEntryTypeChange: function (oEvent) {
            const sKey = oEvent.getParameter("selectedItem").getKey();
            console.log("[Controller] Entry type changed to:", sKey);
            const oTable = this.byId("personTable");
            const oBinding = oTable.getBinding("items");
            if (sKey !== "Persons") {
                oBinding.filter([new Filter("type", "EQ", sKey)]);
            } else {
                oBinding.filter([]);
            }
            this.getView().getModel("viewStateModel").setProperty("/sSelectedEntryType", sKey);
        },

        onAddPress: function () {
            console.log("[Controller] Add pressed");
            const oTable = this.byId("personTable");
            const oMainModel = this.getOwnerComponent().getModel("mainModel");
            const sPath = "/Persons";

            // OData V4 createEntry for transient row (V4-specific, like friend's local add but server-synced)
            const oContext = oMainModel.createEntry(sPath, {
                groupId: "update",
                properties: {
                    ohrId: "",
                    firstName: "",
                    lastName: "",
                    email: "",
                    age: 0
                }
            });

            // Refresh to show at top
            oTable.getBinding("items").refresh(true);

            this.getView().getModel("model").setProperty("/hasPendingChanges", true);
            MessageToast.show("New row added at top. Edit and save.");
        },

        onCopyToClipboard: function () {
            console.log("[Controller] Copy to clipboard pressed");
            const oTable = this.byId("personTable");
            const aContexts = oTable.getSelectedContexts();

            if (aContexts.length === 0) {
                MessageToast.show("Please select at least one row to copy");
                return;
            }

            const aDataToCopy = aContexts.map((oContext) => {
                const oObject = oContext.getObject();
                return {
                    ohrId: oObject.ohrId || "",
                    firstName: oObject.firstName || "",
                    lastName: oObject.lastName || "",
                    email: oObject.email || "",
                    age: oObject.age || ""
                };
            });

            const sTextToCopy = aDataToCopy.map((oObj) =>
                Object.values(oObj).join("\t")
            ).join("\n");

            navigator.clipboard.writeText(sTextToCopy).then(() => {
                MessageToast.show(`Copied ${aDataToCopy.length} rows to clipboard!`);
            }).catch((oError) => {
                console.error("Copy failed:", oError);
                MessageToast.show("Copy failed - check console.");
            });
        },

        onEditPress: function () {
            console.log("[Controller] Edit pressed");
            const oTable = this.byId("personTable");
            const aContexts = oTable.getSelectedContexts();

            if (aContexts.length === 0) {
                MessageToast.show("Select a row to edit.");
                return;
            }

            if (aContexts.length > 1) {
                MessageToast.show("Edit one row at a time.");
                return;
            }

            // Focus first input in selected row (inline edit enabled via Input template)
            const iIndex = oTable.getSelectedIndices()[0];
            const oRow = oTable.getRows()[iIndex];
            if (oRow) {
                const oFirstCell = oRow.getCells()[0];
                if (oFirstCell && oFirstCell.focus) {
                    oFirstCell.focus();
                }
            }
            MessageToast.show("Row editable. Edit inputs and save changes.");
        },

        onDeletePress: function () {
            console.log("[Controller] Delete pressed");
            const oTable = this.byId("personTable");
            const aContexts = oTable.getSelectedContexts();

            if (aContexts.length === 0) {
                MessageToast.show("Select rows to delete.");
                return;
            }

            MessageBox.confirm(`Delete ${aContexts.length} selected row(s)?`, {
                onClose: (sAction) => {
                    if (sAction === "OK") {
                        const oMainModel = this.getOwnerComponent().getModel("mainModel");
                        aContexts.forEach((oContext) => {
                            oMainModel.remove(oContext.getPath(), { groupId: "update" });  // V4 delete
                        });

                        oTable.removeSelections(true);
                        oTable.getBinding("items").refresh();
                        MessageToast.show(`${aContexts.length} row(s) deleted.`);
                        this.getView().getModel("model").setProperty("/hasPendingChanges", true);
                    }
                }
            });
        },

        onUploadPress: function () {
            console.log("[Controller] Upload main action pressed");
            MessageToast.show("Upload functionality - implement file handling.");
        },

        onUploadTemplate: function () {
            console.log("[Controller] Upload Template pressed");
            MessageToast.show("Upload template - implement.");
        },

        onDownloadTemplate: function () {
            console.log("[Controller] Download Template pressed");
            MessageToast.show("Download template - implement export.");
        },

        onAlignToggle: function (oEvent) {
            console.log("[Controller] Align toggle:", oEvent.getParameter("key"));
            const oTable = this.byId("personTable");
            const sKey = oEvent.getParameter("key");

            if (sKey === "more") {
                oTable.removeStyleClass("show-less");
                oTable.addStyleClass("show-more");
            } else {
                oTable.removeStyleClass("show-more");
                oTable.addStyleClass("show-less");
            }
        },

        onSaveChanges: function () {
            const oMainModel = this.getOwnerComponent().getModel("mainModel");
            oMainModel.submitBatch("update").then(() => {
                MessageToast.show("Changes saved.");
                this.byId("personTable").getBinding("items").refresh();
                this.getView().getModel("model").setProperty("/hasPendingChanges", false);
            }).catch((oError) => {
                console.error("Save failed:", oError);
                MessageToast.show("Save failed.");
            });
        },

        onCancelChanges: function () {
            const oMainModel = this.getOwnerComponent().getModel("mainModel");
            oMainModel.resetChanges();
            this.byId("personTable").getBinding("items").refresh();
            MessageToast.show("Changes cancelled.");
            this.getView().getModel("model").setProperty("/hasPendingChanges", false);
        },

        // Inline cell change
        onCellChange: function (oEvent) {
            const oInput = oEvent.getSource();
            const sValue = oEvent.getParameter("value");
            const oContext = oInput.getBindingContext("mainModel");
            const sPath = oContext.getPath();
            const sProperty = oInput.getBinding("value").getPath();

            const oMainModel = this.getOwnerComponent().getModel("mainModel");
            oMainModel.setProperty(sPath + "/" + sProperty, sValue);
            this.getView().getModel("model").setProperty("/hasPendingChanges", true);
            MessageToast.show("Cell updated.");
        },

        // Helpers
        onSelectionChange: function (oEvent) {
            const oTable = oEvent.getSource();
            const bHasSelected = oTable.getSelectedContexts().length > 0;
            this.getView().getModel("model").setProperty("/hasSelected", bHasSelected);
        },

        onModelChange: function () {
            const oMainModel = this.getOwnerComponent().getModel("mainModel");
            this.getView().getModel("model").setProperty("/hasPendingChanges", oMainModel.hasPendingChanges());
        }
    });
});