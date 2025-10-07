sap.ui.define([
    "sap/ui/mdc/odata/v4/TableDelegate",
    "sap/ui/model/Sorter",
    "sap/ui/mdc/FilterField",
    "sap/ui/mdc/Field",
    "sap/ui/mdc/library",
    "sap/m/HBox",
    "sap/m/Button",
    "sap/m/library"
], function (ODataTableDelegate, Sorter, FilterField, Field, mdcLibrary, HBox, Button, mLibrary) {
    "use strict";

    const PersonTableDelegate = Object.assign({}, ODataTableDelegate);

    // Ensure Table advertises support for all desired p13n panels
    PersonTableDelegate.getSupportedP13nModes = function() {
        return ["Column", "Sort", "Filter", "Group"];
    };

    PersonTableDelegate.fetchProperties = function (oTable) {
        console.log("=== [Delegate] fetchProperties called ===");

        const oModel = oTable.getModel();
        if (!oModel) {
            console.error("[Delegate] No model found on table");
            return Promise.resolve([]);
        }

        const oMetaModel = oModel.getMetaModel();
        console.log("[Delegate] MetaModel:", oMetaModel);

        // Get collection path from payload
        const sCollectionPath = oTable.getPayload()?.collectionPath?.replace(/^\//, "") || "Persons";
        console.log("[Delegate] Collection Path:", sCollectionPath);

        // Wait for metadata to be loaded
        return oMetaModel.requestObject(`/${sCollectionPath}/$Type`)
            .then(function (sEntityTypePath) {
                console.log("[Delegate] Entity Type Path:", sEntityTypePath);

                // Request the entity type definition
                return oMetaModel.requestObject(`/${sEntityTypePath}/`);
            })
            .then(function (oEntityType) {
                console.log("[Delegate] Entity Type loaded:", oEntityType);

                const aProperties = [];

                // Iterate through entity type properties
                Object.keys(oEntityType).forEach(function (sPropertyName) {
                    // Skip metadata properties that start with $
                    if (sPropertyName.startsWith("$")) {
                        return;
                    }

                    const oProperty = oEntityType[sPropertyName];
                    console.log("[Delegate] Processing property:", sPropertyName, oProperty);

                    // Check if it's a property (not a navigation property)
                    if (oProperty.$kind === "Property" || !oProperty.$kind) {
                        const sType = oProperty.$Type || "Edm.String";

                        // Include all necessary attributes for sorting/filtering
                        aProperties.push({
                            name: sPropertyName,
                            path: sPropertyName,
                            label: sPropertyName,
                            dataType: sType,
                            sortable: true,           // CRITICAL: Enable sorting
                            filterable: true,         // CRITICAL: Enable filtering
                            groupable: true,          // Enable grouping via p13n
                            maxConditions: -1,
                            caseSensitive: sType === "Edm.String" ? false : undefined
                        });
                    }
                });

                console.log("[Delegate] Final properties array:", aProperties);
                return aProperties;
            })
            .catch(function (oError) {
                console.error("[Delegate] Error fetching properties:", oError);
                return [];
            });
    };

    PersonTableDelegate.updateBindingInfo = function (oTable, oBindingInfo) {
        ODataTableDelegate.updateBindingInfo.apply(this, arguments);

        const sPath = oTable.getPayload()?.collectionPath || "/Persons";
        oBindingInfo.path = sPath;

        // Essential OData V4 parameters - NO $$updateGroupId (not supported by your service)
        oBindingInfo.parameters = Object.assign(oBindingInfo.parameters || {}, {
            $count: true
        });

        // Map group state to sorters for GridTable grouping
        try {
            const oState = oTable.getCurrentState ? oTable.getCurrentState() : {};
            const aGroup = (oState && oState.group) || [];
            if (Array.isArray(aGroup) && aGroup.length > 0) {
                const aExistingSorters = oBindingInfo.sorter || [];
                const aGroupSorters = aGroup.map(function (g) {
                    return new Sorter(g.name, !!g.descending, true);
                });
                oBindingInfo.sorter = aGroupSorters.concat(aExistingSorters);
            }
        } catch (e) {
            // no-op; grouping optional
        }

        // Default sorter to show newest/top by id if no explicit sort applied
        if (!oBindingInfo.sorter || (Array.isArray(oBindingInfo.sorter) && oBindingInfo.sorter.length === 0)) {
            oBindingInfo.sorter = [new Sorter("ohrId", true)];
        }

        console.log("[Delegate] updateBindingInfo - path:", sPath, "bindingInfo:", oBindingInfo);
    };

    PersonTableDelegate.addItem = function (oTable, sPropertyName, mPropertyBag) {
        console.log("[Delegate] addItem called for property:", sPropertyName);

        return this.fetchProperties(oTable).then(function (aProperties) {
            const oProperty = aProperties.find(function (p) {
                return p.name === sPropertyName || p.path === sPropertyName;
            });

            if (!oProperty) {
                console.error("[Delegate] Property not found:", sPropertyName);
                return Promise.reject("Property not found: " + sPropertyName);
            }

            // Format label
            const sLabel = sPropertyName
                .replace(/([A-Z])/g, ' $1')
                .replace(/^./, function(str) { return str.toUpperCase(); })
                .trim();

            // Load the Column module and create column
            return new Promise(function (resolve) {
                sap.ui.require(["sap/ui/mdc/table/Column"], function (Column) {
                    // Special actions column
                    if (sPropertyName === "_actions") {
                        const oColumn = new Column({
                            id: oTable.getId() + "--col-actions",
                            header: "Actions",
                            // Intentionally no propertyKey/dataProperty so p13n does not manage this column
                            template: new HBox({
                                renderType: "Bare",
                                items: [
                                    new Button({
                                        icon: "sap-icon://accept",
                                        type: mLibrary.ButtonType.Transparent,
                                        visible: { parts: [{ path: 'edit>/editingPath' }], formatter: function (sPath) { var rowPath = this.getBindingContext() && this.getBindingContext().getPath(); return sPath === rowPath; } },
                                        press: function () { var c = oTable.data("controller"); c && c.onInlineAccept && c.onInlineAccept(); }
                                    }),
                                    new Button({
                                        icon: "sap-icon://decline",
                                        type: mLibrary.ButtonType.Transparent,
                                        visible: { parts: [{ path: 'edit>/editingPath' }], formatter: function (sPath) { var rowPath = this.getBindingContext() && this.getBindingContext().getPath(); return sPath === rowPath; } },
                                        press: function () { var c = oTable.data("controller"); c && c.onInlineCancel && c.onInlineCancel(); }
                                    })
                                ]
                            })
                        });
                        resolve(oColumn);
                        return;
                    }

                    const oField = new Field({
                        value: "{" + sPropertyName + "}",
                        editMode: {
                            parts: [{ path: 'edit>/editingPath' }],
                            formatter: function (sPath) {
                                var rowPath = this.getBindingContext() && this.getBindingContext().getPath();
                                return sPath === rowPath ? "Editable" : "Display";
                            }
                        },
                        showValueHelp: true,
                        valueHelpRequest: function () {
                            var c = oTable.data("controller");
                            if (c && c.onValueHelpRequest) {
                                var ctx = this.getBindingContext();
                                c.onValueHelpRequest(sPropertyName, ctx);
                            }
                        }
                    });

                    const oColumn = new Column({
                        id: oTable.getId() + "--col-" + sPropertyName,
                        dataProperty: sPropertyName,
                        propertyKey: sPropertyName,
                        header: sLabel,
                        template: oField
                    });

                    console.log("[Delegate] Column created via addItem:", sPropertyName);
                    resolve(oColumn);
                });
            });
        });
    };

    PersonTableDelegate.removeItem = function (oTable, oColumn, mPropertyBag) {
        console.log("[Delegate] removeItem called for column:", oColumn);

        if (oColumn) {
            oColumn.destroy();
        }

        return Promise.resolve(true);
    };

    // Provide FilterField creation for Adaptation Filter panel in table p13n
    PersonTableDelegate.getFilterDelegate = function() {
        return {
            addItem: function(vArg1, vArg2, vArg3) {
                // Normalize signature: MDC may call (oTable, vProperty, mBag) or (vProperty, oTable, mBag)
                var oTable = (vArg1 && typeof vArg1.isA === "function" && vArg1.isA("sap.ui.mdc.Table")) ? vArg1 : vArg2;
                var vProperty = (oTable === vArg1) ? vArg2 : vArg1;
                var mPropertyBag = vArg3;

                // Resolve property name from string, property object, or mPropertyBag
                const sName =
                    (typeof vProperty === "string" && vProperty) ||
                    (vProperty && (vProperty.name || vProperty.path || vProperty.key)) ||
                    (mPropertyBag && (mPropertyBag.name || mPropertyBag.propertyKey)) ||
                    (mPropertyBag && mPropertyBag.property && (mPropertyBag.property.name || mPropertyBag.property.path || mPropertyBag.property.key));
                if (!sName) {
                    return Promise.reject("Invalid property for filter item");
                }

                let sDataType = "sap.ui.model.type.String";
                try {
                    const oModel = oTable.getModel();
                    const oMetaModel = oModel && oModel.getMetaModel && oModel.getMetaModel();
                    if (oMetaModel) {
                        const sCollectionPath = oTable.getPayload()?.collectionPath?.replace(/^\//, "") || "Persons";
                        const oProp = oMetaModel.getObject(`/${sCollectionPath}/${sName}`);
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
                    label: String(sName)
                        .replace(/([A-Z])/g, ' $1')
                        .replace(/^./, function(str) { return str.toUpperCase(); })
                        .trim(),
                    propertyKey: sName,
                    conditions: "{$filters>/conditions/" + sName + "}",
                    dataType: sDataType
                }));
            }
        };
    };

    return PersonTableDelegate;
});