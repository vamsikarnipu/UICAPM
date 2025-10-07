sap.ui.define([], function () {
    "use strict";

    /**
     * Global cache for property information
     * This allows delegate to access property info synchronously
     */
    const PropertyInfoCache = {
        _cache: {},
        
        /**
         * Set property info for a table
         */
        set: function(sTableId, aPropertyInfo) {
            console.log("PropertyInfoCache.set:", sTableId, aPropertyInfo.length, "properties");
            this._cache[sTableId] = aPropertyInfo;
        },
        
        /**
         * Get property info for a table
         */
        get: function(sTableId) {
            const aProps = this._cache[sTableId] || [];
            console.log("PropertyInfoCache.get:", sTableId, aProps.length, "properties");
            return aProps;
        },
        
        /**
         * Clear cache for a table
         */
        clear: function(sTableId) {
            delete this._cache[sTableId];
        }
    };

    return PropertyInfoCache;
});
 