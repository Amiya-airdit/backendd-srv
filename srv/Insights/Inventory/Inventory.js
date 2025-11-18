const XLSX = require('xlsx');
const mongodb = require('mongodb');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
var commonFunc = require('../../ExcelDownload/MainFiles/form');
// var commonFunc = require('../ExcelDownload/MainFiles/form');
const { MongoClient } = require("mongodb");
let client = new MongoClient(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});
const { ObjectId } = require('bson');
const commonPdfFunction = require('../../ExcelDownload/commonFunction/commonPdfFunction');


async function getOverallInventory(params, callback) {
    
    try {
    var deptId = params.deptId;
    var projType = params.projectType;
    var storeType = params.StoreType;
    var query1;
    var query2;
    query1 = { isDeleted: false };
    query2 = [
        { $eq: ["$isDeleted", false] },
    ];

    if (storeType != "null" && storeType != "All" && storeType != "") {
        if (storeType == "AGP") {
            query1.$or = [
                {
                    "Vendor": ""
                },
                {
                    "Vendor": null
                },
                {
                    "Vendor": { $exists: false }
                }
            ]
            query1["Vendor"] = "";
        } else if (storeType == "VENDOR") {
            query1.$and = [
                {
                    "Vendor": { $exists: true }
                },
                {
                    "Vendor": { $ne: null }
                },
                {
                    "Vendor": { $ne: "" }
                }
            ]
        }
    }
    if (deptId != "null" && deptId != "All" && deptId != "") {
        query1["departmentId"] = ObjectId.createFromHexString(deptId);
        query2.push({ $eq: ["$departmentId", ObjectId.createFromHexString(deptId)] });

    } else {
        query2.push({ $eq: ["$departmentId", "$$depId"] })
    }
    console.log("query1", query1)
        if (projType === "Steel") {
            const steelStats = await Promise.all([
                fetchSteelPipeStoreStats(commonFunc.forms.Pipe.formId, "Pipe", query1),
                fetchSteelStoreStats(commonFunc.forms.Elbow.formId, "Elbow", query1),
                fetchSteelStoreStats(commonFunc.forms.Cap.formId, "Cap", query1),
                fetchSteelStoreStats(commonFunc.forms.Tee.formId, "Tee", query1),
                fetchSteelStoreStats(commonFunc.forms.Reducer.formId, "Reducer", query1),
                fetchSteelStoreStats(commonFunc.forms.Bend.formId, "Bend", query1),
                fetchSteelStoreStats(commonFunc.forms.valve.formId, "Valve", query1)
            ]);

            if (steelStats.length === 0) {
                return callback({ "message": "No Data found", "status": 204 });
            }

            return callback({ "data": steelStats, "message": "Data found", "status": 200 });

        } else if (projType === "MDPE") {
            const MDPEStats = await Promise.all([
                fetchMDPESteelPipeStoreStats(commonFunc.mdpeForms.PipeMDPE.formId, "Pipe", query1),
                fetchMDPEStoreStats(commonFunc.mdpeForms.ElbowMDPE.formId, "Elbow", query1),
                fetchMDPEStoreStats(commonFunc.mdpeForms.ReducerMDPE.formId, "Reducer", query1),
                fetchMDPEStoreStats(commonFunc.mdpeForms.CouplerMDPE.formId, "Coupler", query1),
                fetchMDPEStoreStats(commonFunc.mdpeForms.TeeMDPE.formId, "Tee", query1),
                fetchMDPEStoreStats(commonFunc.mdpeForms.SaddleMDPE.formId, "Saddle", query1),
                fetchMDPEStoreStats(commonFunc.mdpeForms.EndCap.formId, "End Cap", query1),
                fetchMDPEStoreStats(commonFunc.mdpeForms.TransitionFittingMDPE.formId, "Transition Fitting", query1),
                fetchMDPEStoreStats(commonFunc.mdpeForms.PEValveMDPE.formId, "PE Valve", query1),
                fetchMDPEStoreStats(commonFunc.mdpeForms.ServiceRegulatorMDPE.formId, "Service Regulator", query1),
                fetchMDPEStoreStats(commonFunc.mdpeForms.MRSMDPE.formId, "MRS", query1),
                fetchMDPEStoreStats(commonFunc.mdpeForms.DRSMDPE.formId, "DRS", query1),
                fetchMDPEStoreStats(commonFunc.mdpeForms.CommercialMetersMDPE.formId, "Commercial Meters", query1)
            ]);

            if (MDPEStats.length === 0) {
                return callback({ "message": "No Data found", "status": 204 });
            }

            return callback({ "data": MDPEStats, "message": "Data found", "status": 200 });

        } else {
            return callback({ "message": "Invalid Project Type", "status": 400 });
        }

    } catch (error) {
        console.error("Error fetching data:", error);
        return callback({
            "message": "No Data found", "status": 204, data:
                [
                    {
                        "asset": "Pipe",
                        "Consumed": "",
                        "Remaining": "",
                        "TotalCount": ""
                    },
                    {
                        "asset": "Elbow",
                        "Consumed": 0,
                        "Remaining": 0,
                        "TotalCount": 0
                    },
                    {
                        "asset": "Cap",
                        "Consumed": 0,
                        "Remaining": 0,
                        "TotalCount": 0
                    },
                    {
                        "asset": "Tee",
                        "Consumed": 0,
                        "Remaining": 0,
                        "TotalCount": 0
                    },
                    {
                        "asset": "Reducer",
                        "Consumed": 0,
                        "Remaining": 0,
                        "TotalCount": 0
                    },
                    {
                        "asset": "Bend",
                        "Consumed": 0,
                        "Remaining": 0,
                        "TotalCount": 0
                    },
                    {
                        "asset": "Valve",
                        "Consumed": 0,
                        "Remaining": 0,
                        "TotalCount": 0
                    },
                    {
                        "asset": "Coupler",
                        "Consumed": 0,
                        "Remaining": 0,
                        "TotalCount": 0
                    },
                    {
                        "asset": "Tee",
                        "Consumed": 0,
                        "Remaining": 0,
                        "TotalCount": 0
                    },
                    {
                        "asset": "Saddle",
                        "Consumed": 0,
                        "Remaining": 0,
                        "TotalCount": 0
                    },
                    {
                        "asset": "End Cap",
                        "Consumed": 0,
                        "Remaining": 0,
                        "TotalCount": 0
                    },
                    {
                        "asset": "Transition Fitting",
                        "Consumed": 0,
                        "Remaining": 0,
                        "TotalCount": 0
                    },
                    {
                        "asset": "PE Valve",
                        "Consumed": 0,
                        "Remaining": 0,
                        "TotalCount": 0
                    },
                    {
                        "asset": "Service Regulator",
                        "Consumed": 0,
                        "Remaining": 0,
                        "TotalCount": 0
                    },
                    {
                        "asset": "MRS",
                        "Consumed": 0,
                        "Remaining": 0,
                        "TotalCount": 0
                    },
                    {
                        "asset": "DRS",
                        "Consumed": 0,
                        "Remaining": 0,
                        "TotalCount": 0
                    },
                    {
                        "asset": "Commercial Meters",
                        "Consumed": 0,
                        "Remaining": 0,
                        "TotalCount": 0
                    }
                ],
        });
    }




}

async function fetchSteelStoreStats(formId, assetType, query, callback) {
    const collectionName = await commonPdfFunction.fetchAssetStore(formId);
    // commonPdfFunction.fetchAssetStore(formId, function (collection) {
    const data = await client.db("AGPTRIAL").collection(collectionName).aggregate([
        {
            $match: query
        },
        {
            $project: {
                // "Pipe No":1,
                "Status": 1,
                "_id": 0
            }
        },
        {
            $facet: {
                "TotalCount": [
                    { $count: 'TotalCount' }
                ],
                "Remaining": [
                    { $match: { Status: { $ne: "Consumed" } } },
                    { $count: 'Remaining' }
                ],
                "Consumed": [
                    { $match: { Status: 'Consumed' } },
                    { $count: 'Consumed' }
                ],
            }
        },
        {
            $project: {
                asset: assetType,
                Consumed: { $cond: { if: { $arrayElemAt: ['$Consumed.Consumed', 0] }, then: { $arrayElemAt: ['$Consumed.Consumed', 0] }, else: 0 } },
                Remaining: { $cond: { if: { $arrayElemAt: ['$Remaining.Remaining', 0] }, then: { $arrayElemAt: ['$Remaining.Remaining', 0] }, else: 0 } },
                TotalCount: { $cond: { if: { $arrayElemAt: ['$TotalCount.TotalCount', 0] }, then: { $arrayElemAt: ['$TotalCount.TotalCount', 0] }, else: 0 } },
            }
        }
    ]).toArray();
    if (data?.length)
        return (data[0]);
    else {
        console.log(err)
        return ({
            asset: assetType,
            Consumed: 0,
            Remaining: 0,
            TotalCount: 0
        })
    }

    // })
}

async function fetchSteelPipeStoreStats(formId, assetType, query, callback) {
    const collectionName = await commonPdfFunction.fetchAssetStore(formId);
    // commonPdfFunction.fetchAssetStore(formId, function (collection) {
    const data = await client.db("AGPTRIAL").collection(collectionName).aggregate([
        {
            $match: query
        },
        {
            $project: {
                "Status": 1,
                "_id": 0,
                "Length (m)": 1
            }
        },
        {
            $facet: {
                "TotalCount": [
                    {
                        $group: {
                            _id: null,
                            Count: { $sum: 1 },
                            Length: { $sum: "$Length (m)" },

                        }
                    },
                    {
                        $addFields: {
                            totalCount: { $toString: "$Count" },
                            totalLength: { $toString: "$Length" }
                        }
                    },
                    {
                        $project: {
                            TotalCount: { $concat: ["$totalCount", " ", "(", "$totalLength", " ", "m", ")"] }
                        }
                    }
                ],
                "Remaining": [
                    { $match: { Status: { $ne: "Consumed" } } },
                    {
                        $group: {
                            _id: null,
                            Count: { $sum: 1 },
                            Length: { $sum: "$Length (m)" }
                        }
                    },
                    {
                        $addFields: {
                            totalCount: { $toString: "$Count" },
                            totalLength: { $toString: "$Length" }
                        }
                    },
                    {
                        $project: {
                            Remaining: { $concat: ["$totalCount", " ", "(", "$totalLength", " ", "m", ")"] }
                        }
                    }
                ],
                "Consumed": [
                    { $match: { Status: 'Consumed' } },
                    {
                        $group: {
                            _id: null,
                            Count: { $sum: 1 },
                            Length: { $sum: "$Length (m)" }
                        }
                    },
                    {
                        $addFields: {
                            totalCount: { $toString: "$Count" },
                            totalLength: { $toString: "$Length" }
                        }
                    },
                    {
                        $project: {
                            Consumed: { $concat: ["$totalCount", " ", "(", "$totalLength", " ", "m", ")"] }
                        }
                    }
                ],

            }

        },
        {
            $project: {
                asset: assetType,
                Consumed: { $cond: { if: { $arrayElemAt: ['$Consumed.Consumed', 0] }, then: { $arrayElemAt: ['$Consumed.Consumed', 0] }, else: 0 } },
                Remaining: { $cond: { if: { $arrayElemAt: ['$Remaining.Remaining', 0] }, then: { $arrayElemAt: ['$Remaining.Remaining', 0] }, else: 0 } },
                TotalCount: { $cond: { if: { $arrayElemAt: ['$TotalCount.TotalCount', 0] }, then: { $arrayElemAt: ['$TotalCount.TotalCount', 0] }, else: 0 } },
            }
        }
    ]).toArray();
    if (data?.length)
        return (data[0]);
    else {
        console.log(err)
        return ({
            asset: assetType,
            Consumed: 0,
            Remaining: 0,
            TotalCount: 0
        })
    }
}

async function fetchMDPEStoreStats(formId, assetType, query, callback) {
    const collectionName = await commonPdfFunction.fetchAssetStore(formId);
    // commonPdfFunction.fetchAssetStore(formId, function (collection) {
    const data = await client.db("AGPTRIAL").collection(collectionName).aggregate([
        {
            $match: query
        },
        {
            $project: {
                // "Pipe No":1,
                "Status": 1,
                "_id": 0
            }
        },
        {
            $facet: {
                "TotalCount": [
                    { $count: 'TotalCount' }
                ],
                "Remaining": [
                    { $match: { Status: { $ne: "Consumed" } } },
                    { $count: 'Remaining' }
                ],
                "Consumed": [
                    { $match: { Status: 'Consumed' } },
                    { $count: 'Consumed' }
                ],
            }
        },
        {
            $project: {
                asset: assetType,
                Consumed: { $cond: { if: { $arrayElemAt: ['$Consumed.Consumed', 0] }, then: { $arrayElemAt: ['$Consumed.Consumed', 0] }, else: 0 } },
                Remaining: { $cond: { if: { $arrayElemAt: ['$Remaining.Remaining', 0] }, then: { $arrayElemAt: ['$Remaining.Remaining', 0] }, else: 0 } },
                TotalCount: { $cond: { if: { $arrayElemAt: ['$TotalCount.TotalCount', 0] }, then: { $arrayElemAt: ['$TotalCount.TotalCount', 0] }, else: 0 } },
            }
        }
    ]).toArray();
    if (data?.length)
        return (data[0]);
    else {
        console.log(err)
        return ({
            asset: assetType,
            Consumed: 0,
            Remaining: 0,
            TotalCount: 0
        })
    }
}

async function fetchMDPESteelPipeStoreStats(formId, assetType, query, callback) {
    const collectionName = await commonPdfFunction.fetchAssetStore(formId);
    // commonPdfFunction.fetchAssetStore(formId, function (collection) {
    const data = await client.db("AGPTRIAL").collection(collectionName).aggregate([
        {
            $match: query
        },
        {
            $project: {
                // "Pipe No":1,
                "Status": 1,
                "_id": 0,
                "Pipe Length": 1
            }
        },
        {
            $facet: {
                "TotalCount": [
                    {
                        $group: {
                            _id: null,
                            Count: { $sum: 1 },
                            Length: { $sum: "$Pipe Length" },

                        }
                    },
                    {
                        $addFields: {
                            totalCount: { $toString: "$Count" },
                            totalLength: { $toString: "$Length" }
                        }
                    },
                    {
                        $project: {
                            TotalCount: { $concat: ["$totalCount", " ", "(", "$totalLength", " ", "m", ")"] }
                        }
                    }
                ],
                "Remaining": [
                    { $match: { Status: { $ne: "Consumed" } } },
                    {
                        $group: {
                            _id: null,
                            Count: { $sum: 1 },
                            Length: { $sum: "$Pipe Length" }
                        }
                    },
                    {
                        $addFields: {
                            totalCount: { $toString: "$Count" },
                            totalLength: { $toString: "$Length" }
                        }
                    },
                    {
                        $project: {
                            Remaining: { $concat: ["$totalCount", " ", "(", "$totalLength", " ", "m", ")"] }
                        }
                    }
                ],
                "Consumed": [
                    { $match: { Status: 'Consumed' } },
                    {
                        $group: {
                            _id: null,
                            Count: { $sum: 1 },
                            Length: { $sum: "$Pipe Length" }
                        }
                    },
                    {
                        $addFields: {
                            totalCount: { $toString: "$Count" },
                            totalLength: { $toString: "$Length" }
                        }
                    },
                    {
                        $project: {
                            Consumed: { $concat: ["$totalCount", " ", "(", "$totalLength", " ", "m", ")"] }
                        }
                    }
                ],

            }

        },
        {
            $project: {
                asset: assetType,
                Consumed: { $cond: { if: { $arrayElemAt: ['$Consumed.Consumed', 0] }, then: { $arrayElemAt: ['$Consumed.Consumed', 0] }, else: 0 } },
                Remaining: { $cond: { if: { $arrayElemAt: ['$Remaining.Remaining', 0] }, then: { $arrayElemAt: ['$Remaining.Remaining', 0] }, else: 0 } },
                TotalCount: { $cond: { if: { $arrayElemAt: ['$TotalCount.TotalCount', 0] }, then: { $arrayElemAt: ['$TotalCount.TotalCount', 0] }, else: 0 } },
            }
        }
    ]).toArray();
    if (data?.length)
        return (data[0]);
    else {
        console.log(err)
        return ({
            asset: assetType,
            Consumed: 0,
            Remaining: 0,
            TotalCount: 0
        })
    }
}

module.exports = {
    getOverallInventory: getOverallInventory
}