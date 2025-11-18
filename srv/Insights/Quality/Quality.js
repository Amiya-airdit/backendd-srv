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
const moment = require("moment");
const { ObjectId } = require('bson');

async function weldWiseActivity(data, callback) {
    let minimumBarLength = 2;
    
    try {
    let departmentMatch = {
        isDeleted: false
    };
    let projectMatch = {
        isDeleted: false,
        equipmentType: "Steel"
    }
    if (data.dateRange) {
        data.dateRange = JSON.parse(data.dateRange)
    }
    if (data.deptId != "All") {
        let projectIds = JSON.parse(data.projectIds);
        departmentMatch._id = ObjectId.createFromHexString(data.deptId);
        projectMatch.departmentId = ObjectId.createFromHexString(data.deptId);
        projectMatch._id = {
            $in: projectIds.map(x => ObjectId.createFromHexString(x))
        }
    };
    let groupQuery = {
        _id: null,
        TOTAL: {
            $sum: 1
        },
        VALIDATED: {
            $sum: {
                $cond: [
                    {
                        $eq: ["$" + commonFunc.QCStatus.key, commonFunc.QCStatus.approved]
                    },
                    1,
                    0
                ]
            }
        },
        REVALIDATED: {
            $sum: {
                $cond: [
                    {
                        $eq: ["$" + commonFunc.QCStatus.key, commonFunc.QCStatus.revalidated]
                    },
                    1,
                    0
                ]
            }
        },
        REJECTED: {
            $sum: {
                $cond: [
                    {
                        $eq: ["$" + commonFunc.QCStatus.key, commonFunc.QCStatus.rejected]
                    },
                    1,
                    0
                ]
            }
        },
        PENDING: {
            $sum: {
                $cond: [
                    {
                        $eq: ["$" + commonFunc.QCStatus.key, commonFunc.QCStatus.pending]
                    },
                    1,
                    0
                ]
            }
        }
    };
    
        const result = await client.db('AGPTRIAL').collection("departments").aggregate([
            {
                $match: departmentMatch
            },
            {
                $group: {
                    _id: null,
                    ga_names: { $push: "$name" }
                }
            },
            {
                $lookup: {
                    from: "Projects",
                    let: {},
                    pipeline: [
                        {
                            $match: projectMatch
                        },
                        {
                            $group: {
                                _id: null,
                                project_ids: { $push: "$_id" },
                                project_names: { $push: "$name" }
                            }
                        }
                    ],
                    as: "projects"
                }
            },
            {
                $unwind: "$projects"
            },
            {
                $project: {
                    ga_names: 1,
                    project_ids: "$projects.project_ids",
                    project_names: "$projects.project_names"
                }

            },

            {
                $lookup: {
                    from: "SteelWelding",
                    let: {
                        project_ids: "$project_ids"
                    },
                    pipeline: weldWisePipelineQuery({}, data, groupQuery, commonFunc.weldWidgetIds.weldDate),
                    as: "WELDING"
                }
            },
            {
                $lookup: {
                    from: "ActivityNDTRadiography",
                    let: {
                        project_ids: "$project_ids"
                    },
                    pipeline: weldWisePipelineQuery({}, data, groupQuery, commonFunc.radiographyWidgets.testDate),
                    as: "NDT-RADIOGRAPHY"
                }
            },
            {
                $lookup: {
                    from: "ActivityNDTUltrasonic",
                    let: {
                        project_ids: "$project_ids"
                    },
                    pipeline: weldWisePipelineQuery({}, data, groupQuery, commonFunc.ultrasonicWidgets.examinationDate),
                    as: "NDT-Ultrasonic"
                }
            },
            {
                $lookup: {
                    from: "ActivityWeldingrepairactivity",
                    let: {
                        project_ids: "$project_ids"
                    },
                    pipeline: weldWisePipelineQuery({}, data, groupQuery, commonFunc.weldRepairWidgetIds.dptDate),
                    as: "Weld-Repair"
                }
            },
            {
                $lookup: {
                    from: "ActivityCoating",
                    let: {
                        project_ids: "$project_ids"
                    },
                    pipeline: weldWisePipelineQuery({}, data, groupQuery, commonFunc.coatingWidgetIds.date),
                    as: "Coating"
                }
            },
            {
                $unwind: {
                    path: "$WELDING",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $unwind: {
                    path: "$NDT-RADIOGRAPHY",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $unwind: {
                    path: "$NDT-Ultrasonic",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $unwind: {
                    path: "$Weld-Repair",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $unwind: {
                    path: "$Coating",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $addFields: {
                    projNames: {
                        $map: {
                            input: "$project_names",
                            as: "projectNames",
                            in: {
                                // $concat: ["<span class='badge bg-light text-dark text-white my-1 mx-1'>", {
                                //     $concat: [{
                                //         $toString: { $add: [1, { "$indexOfArray": ["$project_names", "$$projectNames"] }] }
                                //     }, ".", " ", "$$projectNames"]
                                // }, "</span>"]
                                $concat: ["<span class='badge bg-light text-dark text-white my-1 mx-1'>", "$$projectNames", "</span>"]
                            }
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    data: [
                        {
                            data: [
                                { $cond: ["$WELDING", "$WELDING.TOTAL", 0] },
                                { $cond: ["$NDT-RADIOGRAPHY", "$NDT-RADIOGRAPHY.TOTAL", 0] },
                                { $cond: ["$NDT-Ultrasonic", "$NDT-Ultrasonic.TOTAL", 0] },
                                { $cond: ["$Weld-Repair", "$Weld-Repair.TOTAL", 0] },
                                { $cond: ["$Coating", "$Coating.TOTAL", 0] }
                            ],
                            label: "Total"
                        },
                        {
                            data: [
                                { $cond: ["$WELDING", "$WELDING.VALIDATED", 0] },
                                { $cond: ["$NDT-RADIOGRAPHY", "$NDT-RADIOGRAPHY.VALIDATED", 0] },
                                { $cond: ["$NDT-Ultrasonic", "$NDT-Ultrasonic.VALIDATED", 0] },
                                { $cond: ["$Weld-Repair", "$Weld-Repair.VALIDATED", 0] },
                                { $cond: ["$Coating", "$Coating.VALIDATED", 0] }
                            ],
                            label: "Validated"
                        },
                        {
                            data: [
                                { $cond: ["$WELDING", "$WELDING.REVALIDATED", 0] },
                                { $cond: ["$NDT-RADIOGRAPHY", "$NDT-RADIOGRAPHY.REVALIDATED", 0] },
                                { $cond: ["$NDT-Ultrasonic", "$NDT-Ultrasonic.REVALIDATED", 0] },
                                { $cond: ["$Weld-Repair", "$Weld-Repair.REVALIDATED", 0] },
                                { $cond: ["$Coating", "$Coating.REVALIDATED", 0] }
                            ],
                            label: "Revalidated",
                            // hidden: true
                        },
                        {
                            data: [
                                { $cond: ["$WELDING", "$WELDING.REJECTED", 0] },
                                { $cond: ["$NDT-RADIOGRAPHY", "$NDT-RADIOGRAPHY.REJECTED", 0] },
                                { $cond: ["$NDT-Ultrasonic", "$NDT-Ultrasonic.REJECTED", 0] },
                                { $cond: ["$Weld-Repair", "$Weld-Repair.REJECTED", 0] },
                                { $cond: ["$Coating", "$Coating.REJECTED", 0] }
                            ],
                            label: "Rejected"
                        },
                        {
                            data: [
                                { $cond: ["$WELDING", "$WELDING.PENDING", 0] },
                                { $cond: ["$NDT-RADIOGRAPHY", "$NDT-RADIOGRAPHY.PENDING", 0] },
                                { $cond: ["$NDT-Ultrasonic", "$NDT-Ultrasonic.PENDING", 0] },
                                { $cond: ["$Weld-Repair", "$Weld-Repair.PENDING", 0] },
                                { $cond: ["$Coating", "$Coating.PENDING", 0] }
                            ],
                            label: "Pending"
                            // hidden: true
                        }
                    ],
                    labels: ["WELDING", "NDT-RADIOGRAPHY", "NDT-Ultrasonic", "Weld-Repair", "Coating"],
                    title: {
                        $cond: {
                            if:
                                { $eq: [data.deptId, "All"] },
                            then: {
                                $concat: [commonFunc.dashBoardConstants.allBreakSpaces, {
                                    $reduce: {
                                        input: "$ga_names",
                                        initialValue: commonFunc.dashBoardConstants.allHeader,
                                        in: {
                                            $cond: {
                                                if: { "$eq": [{ "$indexOfArray": ["$ga_names", "$$this"] }, 0] },
                                                // then: { "$concat": ["$$value", "$$this"] },
                                                // else: { "$concat": ["$$value", ", ", "$$this"] }
                                                then: { "$concat": ["$$value", "<span class='badge bg-light text-dark text-white my-1 mx-1'>", "$$this", "</span>"] },
                                                else: { "$concat": ["$$value", "<span class='badge bg-light text-dark text-white my-1 mx-1'>", "$$this", "</span>"] }

                                            }
                                        }

                                    }
                                }, commonFunc.dashBoardConstants.tagEnd]
                            },
                            else: {
                                $concat: [{
                                    $concat: [commonFunc.dashBoardConstants.gaHeader, commonFunc.dashBoardConstants.gaBreakSpaces, {
                                        $arrayElemAt: [
                                            "$ga_names",
                                            0
                                        ]
                                    }, commonFunc.dashBoardConstants.tagEnd]
                                }, {

                                    $concat: [commonFunc.dashBoardConstants.projectHeader, commonFunc.dashBoardConstants.projectBreakSpaces, {
                                        $reduce: {
                                            input: "$projNames",
                                            initialValue: "",
                                            in: { $concat: ["$$value", "$$this"] }

                                        }
                                    }]
                                }]
                            }
                        }
                    }
                }
            }
        ]).toArray();
        
        if (result.length) {
            callback({ status: commonFunc.statusCodes.successStatusCode, data: result })
        } else {
            let data = [{
                data: [
                    { data: [0, 0, 0, 0, 0], label: "Total",},
                    { data: [0, 0, 0, 0, 0], label: "Validated",},
                    {
                        data: [0, 0, 0, 0, 0], label: "Revalidated",
                                           },
                    { data: [0, 0, 0, 0, 0], label: "Rejected", },
                    {
                        data: [0, 0, 0, 0, 0], label: "Pending",
                                           }
                ],
                labels: ["WELDING", "NDT-RADIOGRAPHY", "NDT-Ultrasonic", "Weld-Repair", "Coating"]
            }]
            callback({ status: commonFunc.statusCodes.successStatusCode, data: data })
        }
    } catch (err) {
        let data = [{
            data: [
                { data: [0, 0, 0, 0, 0], label: "Total",},
                { data: [0, 0, 0, 0, 0], label: "Validated",},
                {
                    data: [0, 0, 0, 0, 0], label: "Revalidated",
                },
                { data: [0, 0, 0, 0, 0], label: "Rejected", },
                {
                    data: [0, 0, 0, 0, 0], label: "Pending",
                }
            ],
            labels: ["WELDING", "NDT-RADIOGRAPHY", "NDT-Ultrasonic", "Weld-Repair", "Coating"]
        }]
        callback({ status: commonFunc.statusCodes.successStatusCode, data: data })
    }
}


function weldWisePipelineQuery(projects, data, groupQuery, dateRangeKey) {
    return [
        {
            $match: weldWiseMatchQuery(projects, data, dateRangeKey)
        },
        {
            $group: groupQuery
        },
        {
            $project: {
                _id: 0
            }
        }
    ];
}

function weldWiseMatchQuery(projects, data, dateRangeKey) {
    let matchQuery = {
        $expr: {
            $in: ["$projectId", "$$project_ids"]
        }
    };
    if (data.dateRange.length) {
        let dateRange = processDateRange(data.dateRange)
        matchQuery.$and = [];
        let greaterThanCondition = {};
        greaterThanCondition[dateRangeKey] = { $gte: dateRange.fromdate };
        let lessThanCondition = {};
        lessThanCondition[dateRangeKey] = { $lte: dateRange.todate };
        matchQuery.$and.push(greaterThanCondition, lessThanCondition);

        return matchQuery;
    } else {
        return matchQuery;
    }
}


function MdpeWisePipelineQuery(projects, data, groupQuery, dateRangeKey) {
    return [
        {
            $match: MdpeWiseMatchQuery(projects, data, dateRangeKey)
        },
        {
            $group: groupQuery
        },
        {
            $project: {
                _id: 0
            }
        }
    ];
}

function MdpeWiseMatchQuery(projects, data, dateRangeKey) {
    let matchQuery = {
    };
    if (data.dateRange.length) {
        let dateRange = processDateRange(data.dateRange)
        matchQuery.$and = [];
        let greaterThanCondition = {};
        greaterThanCondition[dateRangeKey] = { $gte: dateRange.fromdate };
        let lessThanCondition = {};
        lessThanCondition[dateRangeKey] = { $lte: dateRange.todate };
        matchQuery.$and.push(greaterThanCondition, lessThanCondition);

        return matchQuery;
    } else {
        return matchQuery;
    }
}

function processDateRange(dateRange) {
    // return {
    //     fromdate: dateRange[0],
    //     todate: dateRange[1]
    // }
    return {
        fromdate: new Date(new Date(dateRange[0]).setHours(0, 0, 0, 0)).toISOString(),
        todate: new Date(new Date(dateRange[1]).setHours(23, 59, 59, 999)).toISOString()
    }
}


function roundOffCondition(activity, status) {
    return {
        $cond: [
            "$" + activity,
            {
                $divide: [
                    {
                        $toInt: {
                            $multiply: ["$" + activity + "." + status, 100]
                        }
                    },
                    100
                ]
            },
            0
        ]
    };
}

async function lengthWiseActivity(data, callback) {
    let minimumBarLength = 2;
    try {

    let departmentMatch = {
        isDeleted: false
    };
    if (data.dateRange) {
        data.dateRange = JSON.parse(data.dateRange)
    }
    let projectMatch = {
        isDeleted: false,
        equipmentType: "Steel"
    }
    if (data.deptId != "All") {
        let projectIds = JSON.parse(data.projectIds);
        departmentMatch._id = ObjectId.createFromHexString(data.deptId);
        projectMatch.departmentId = ObjectId.createFromHexString(data.deptId);
        projectMatch._id = {
            $in: projectIds.map(x => ObjectId.createFromHexString(x))
        }
    };

    
        const result = await client.db('AGPTRIAL').collection("departments").aggregate([
            {
                $match: departmentMatch
            },
            {
                $group: {
                    _id: null,
                    ga_names: { $push: "$name" }
                }
            },
            {
                $lookup: {
                    from: "Projects",
                    let: {},
                    pipeline: [
                        {
                            $match: projectMatch
                        },
                        {
                            $group: {
                                _id: null,
                                project_ids: { $push: "$_id" },
                                project_names: { $push: "$name" }
                            }
                        }
                    ],
                    as: "projects"
                }
            },
            {
                $unwind: "$projects"
            },
            {
                $project: {
                    ga_names: 1,
                    project_ids: "$projects.project_ids",
                    project_names: "$projects.project_names"
                }
            },
            {
                $lookup: {
                    from: "ActivityStringing",
                    let: {
                        project_ids: "$project_ids"
                    },
                    pipeline: lengthWisePipelineQuery({}, data, commonFunc.stringingWidgetIds.sectionLength, commonFunc.stringingWidgetIds.date),
                    as: "Stringing"
                }
            },
            {
                $lookup: {
                    from: "ActivityTrenching",
                    let: {
                        project_ids: "$project_ids"
                    },
                    pipeline: lengthWisePipelineQuery({}, data, commonFunc.trenchingWidgets.sectionLength, commonFunc.trenchingWidgets.date),
                    "as": "Trenching"
                }
            },
            {
                $lookup: {
                    from: "ActivityLowering",
                    let: {
                        project_ids: "$project_ids"
                    },
                    pipeline: lengthWisePipelineQuery({}, data, commonFunc.loweringWidgetIds.sectionLength, "submittedTime"),
                    "as": "Lowering"
                }
            },
            {
                $lookup: {
                    from: "ActivityBackfilling",
                    let: {
                        project_ids: "$project_ids"
                    },
                    pipeline: lengthWisePipelineQuery({}, data, commonFunc.backFillingWidgetIds.sectionLength, "submittedTime"),
                    "as": "Backfilling"
                }
            },
            {
                $lookup: {
                    from: "ActivityCrossings",
                    let: {
                        project_ids: "$project_ids"
                    },
                    pipeline: lengthWisePipelineQuery({}, data, commonFunc.crossingTestWidgetIds.crossingLength, "submittedTime"),
                    "as": "Crossings"
                }
            },
            {
                $unwind: {
                    path: "$Stringing",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $unwind: {
                    path: "$Trenching",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $unwind: {
                    path: "$Lowering",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $unwind: {
                    path: "$Backfilling",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $unwind: {
                    path: "$Crossings",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $addFields: {
                    projNames: {
                        $map: {
                            input: "$project_names",
                            as: "projectNames",
                            in: "$$projectNames" 
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    data: [
                        {
                            data: [
                                roundOffCondition("Stringing", "TOTAL"),
                                roundOffCondition("Trenching", "TOTAL"),
                                roundOffCondition("Lowering", "TOTAL"),
                                roundOffCondition("Backfilling", "TOTAL"),
                                roundOffCondition("Crossings", "TOTAL")
                            ],
                            label: "Total"
                        },
                        {
                            data: [
                                roundOffCondition("Stringing", "VALIDATED"),
                                roundOffCondition("Trenching", "VALIDATED"),
                                roundOffCondition("Lowering", "VALIDATED"),
                                roundOffCondition("Backfilling", "VALIDATED"),
                                roundOffCondition("Crossings", "VALIDATED")
                            ],
                            label: "Validated"
                        },
                        {
                            data: [
                                roundOffCondition("Stringing", "REVALIDATED"),
                                roundOffCondition("Trenching", "REVALIDATED"),
                                roundOffCondition("Lowering", "REVALIDATED"),
                                roundOffCondition("Backfilling", "REVALIDATED"),
                                roundOffCondition("Crossings", "REVALIDATED")
                            ],
                            label: "Revalidated"
                            // hidden: true
                        },
                        {
                            data: [
                                roundOffCondition("Stringing", "REJECTED"),
                                roundOffCondition("Trenching", "REJECTED"),
                                roundOffCondition("Lowering", "REJECTED"),
                                roundOffCondition("Backfilling", "REJECTED"),
                                roundOffCondition("Crossings", "REJECTED")
                            ],
                            label: "Rejected"
                        },
                        {
                            data: [
                                roundOffCondition("Stringing", "PENDING"),
                                roundOffCondition("Trenching", "PENDING"),
                                roundOffCondition("Lowering", "PENDING"),
                                roundOffCondition("Backfilling", "PENDING"),
                                roundOffCondition("Crossings", "PENDING")
                            ],
                            label: "Pending"
                            // hidden: true
                        }
                    ],
                    labels: ["Stringing", "Trenching", "Lowering", "Backfilling", "Crossings"]
                }
            }
        ]).toArray();
        //  function (err, result) {
        if (result.length) {
            return callback({ status: commonFunc.statusCodes.successStatusCode, data: result })
        } else {
            let data = [{
                data: [
                    { data: [0, 0, 0, 0, 0], label: "Total",},
                    { data: [0, 0, 0, 0, 0], label: "Validated",},
                    {
                        data: [0, 0, 0, 0, 0], label: "Revalidated",
                        //  hidden: true,
                        
                    },
                    { data: [0, 0, 0, 0, 0], label: "Rejected"},
                    {
                        data: [0, 0, 0, 0, 0], label: "Pending",
                        //  hidden: true,
                        
                    }
                ],
                labels: ["Stringing", "Trenching", "Lowering", "Backfilling", "Crossings"]
            }];
            return callback({ status: commonFunc.statusCodes.successStatusCode, data: data })
        }
        // })
    } catch (err) {
        let data = [{
            data: [
                { data: [0, 0, 0, 0, 0], label: "Total", },
                { data: [0, 0, 0, 0, 0], label: "Validated", },
                {
                    data: [0, 0, 0, 0, 0], label: "Revalidated",
                    //  hidden: true,
                   
                },
                { data: [0, 0, 0, 0, 0], label: "Rejected", },
                {
                    data: [0, 0, 0, 0, 0], label: "Pending",
                    //  hidden: true,
                   
                }
            ],
            labels: ["Stringing", "Trenching", "Lowering", "Backfilling", "Crossings"]
        }];
        return callback({ status: commonFunc.statusCodes.successStatusCode, data: data })
    }


}

async function MDPELengthWiseActivity(data, callback) {
    let minimumBarLength = 2;
    try {

        let departmentMatch = {
            isDeleted: false
        };
        if (data.dateRange) {
            data.dateRange = JSON.parse(data.dateRange)
        }
        let projectMatch = {
            isDeleted: false,
            equipmentType: "MDPE"
        }
        if (data.deptId != "All") {
            let projectIds = JSON.parse(data.projectIds);
            departmentMatch._id = ObjectId.createFromHexString(data.deptId);
            projectMatch.departmentId = ObjectId.createFromHexString(data.deptId);
            projectMatch._id = {
                $in: projectIds.map(x => ObjectId.createFromHexString(x))
            }
        };


        const result = await client.db('AGPTRIAL').collection("departments").aggregate([
            {
                $match: departmentMatch,
            },
            {
                $group: {
                    _id: null,
                    ga_names: { $push: "$name" }
                }
            },
            {
                $lookup: {
                    from: "Projects",
                    let: {},
                    pipeline: [
                        {
                            $match: projectMatch
                        },
                        {
                            $group: {
                                _id: null,
                                project_ids: { $push: "$_id" },
                                project_names: { $push: "$name" }
                            }
                        }
                    ],
                    as: "projects"
                }
            },
            {
                $unwind: "$projects"
            },
            {
                $project: {
                    ga_names: 1,
                    project_ids: "$projects.project_ids",
                    project_names: "$projects.project_names"
                }
            },
            {
                $lookup: {
                    from: "MDPEPipe",
                    let: {
                        project_ids: "$project_ids"
                    },
                    pipeline: lengthWisePipelineQuery({}, data, commonFunc.mdpePipeWidgetIds.consumedLength, "lastUpdatedDate"),
                    as: "MDPELength"
                }
            },
            {
                $unwind: {
                    path: "$MDPELength",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $addFields: {
                    projNames: {
                        $map: {
                            input: "$project_names",
                            as: "projectNames",
                            in: "$$projectNames" 
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    data: [
                        {
                            data: [
                                roundOffCondition("MDPELength", "TOTAL")
                            ],
                            label: "Total"
                        },
                        {
                            data: [
                                roundOffCondition("MDPELength", "VALIDATED")
                            ],
                            label: "Validated"
                        },
                        {
                            data: [
                                roundOffCondition("MDPELength", "REVALIDATED")
                            ],
                            label: "Revalidated",
                            // hidden: true
                        },
                        {
                            data: [
                                roundOffCondition("MDPELength", "REJECTED")
                            ],
                            label: "Rejected"
                        },
                        {
                            data: [
                                roundOffCondition("MDPELength", "PENDING")
                            ],
                            label: "Pending",
                            // hidden: true
                        }
                    ],
                    labels: ["MDPE PIPE Length"],
                    title: {
                        $cond: {
                            if:
                                { $eq: [data.deptId, "All"] },
                            then: {
                                $concat: [commonFunc.dashBoardConstants.allBreakSpaces, {
                                    $reduce: {
                                        input: "$ga_names",
                                        initialValue: commonFunc.dashBoardConstants.allHeader,
                                        in: {
                                            $cond: {
                                                if: { "$eq": [{ "$indexOfArray": ["$ga_names", "$$this"] }, 0] },
                                                // then: { "$concat": ["$$value", "$$this"] },
                                                // else: { "$concat": ["$$value", ", ", "$$this"] }
                                                then: { "$concat": ["$$value", "<span class='badge bg-light text-dark text-white my-1 mx-1'>", "$$this", "</span>"] },
                                                else: { "$concat": ["$$value", "<span class='badge bg-light text-dark text-white my-1 mx-1'>", "$$this", "</span>"] }

                                            }
                                        }

                                    }
                                }, commonFunc.dashBoardConstants.tagEnd]
                            },
                            else: {
                                $concat: [{
                                    $concat: [commonFunc.dashBoardConstants.gaHeader, commonFunc.dashBoardConstants.gaBreakSpaces, {
                                        $arrayElemAt: [
                                            "$ga_names",
                                            0
                                        ]
                                    }, commonFunc.dashBoardConstants.tagEnd]
                                }, {

                                    $concat: [commonFunc.dashBoardConstants.projectHeader, commonFunc.dashBoardConstants.projectBreakSpaces, {
                                        $reduce: {
                                            input: "$projNames",
                                            initialValue: "",
                                            in: { $concat: ["$$value", "$$this"] }

                                        }
                                    }]
                                }]
                            }
                        }
                    }
                }
            }
        ]).toArray();
        //  function (err, result) {
        if (result.length) {
            return callback({ status: commonFunc.statusCodes.successStatusCode, data: result })
        } else {
            let data = [{
                data: [
                    { data: [0, 0, 0, 0, 0], label: "Total"},
                    { data: [0, 0, 0, 0, 0], label: "Validated"},
                    { data: [0, 0, 0, 0, 0], label: "Revalidated", },
                    { data: [0, 0, 0, 0, 0], label: "Rejected"},
                    {
                        data: [0, 0, 0, 0, 0], label: "Pending",
                    }
                ],
                labels: ["MDPE PIPE Length"]
            }];
            return callback({ status: commonFunc.statusCodes.successStatusCode, data: data })
        }
        // })
    } catch (err) {
        let data = [{
            data: [
                { data: [0, 0, 0, 0, 0], label: "Total", },
                { data: [0, 0, 0, 0, 0], label: "Validated", },
                { data: [0, 0, 0, 0, 0], label: "Revalidated",  },
                { data: [0, 0, 0, 0, 0], label: "Rejected", },
                {
                    data: [0, 0, 0, 0, 0], label: "Pending",
                }
            ],
            labels: ["MDPE PIPE Length"]
        }];
        return callback({ status: commonFunc.statusCodes.successStatusCode, data: data })
    }


}

function lengthWiseMatchQuery(projects, data, dateRangeKey) {
    let matchQuery = {};

    matchQuery = {
        '$expr': { '$in': ['$projectId', '$$project_ids'] }
    }

    if (data.dateRange.length) {
        let dateRange = processDateRange(data.dateRange)
        matchQuery.$and = []
        let greaterThanCondition = {};
        greaterThanCondition[dateRangeKey] = { $gte: dateRange.fromdate };
        let lessThanCondition = {};
        lessThanCondition[dateRangeKey] = { $lte: dateRange.todate };
        matchQuery.$and.push(greaterThanCondition, lessThanCondition);
        console.log(matchQuery);

        return matchQuery;
    } else {
        console.log(matchQuery);
        return matchQuery;
    }
    
}

function lengthWiseGroupQuery(lengthWidget) {

    let lengthValidation = {
        $cond: {
            if: {
                $or: [
                    { $not: "$" + lengthWidget },
                    { $eq: ["$" + lengthWidget, ""] }
                ]
            },
            then: 0,
            else: { $toDecimal: "$" + lengthWidget }
        }
    }

    return {
        _id: null,
        TOTAL: {
            $sum: lengthValidation,
        },
        VALIDATED: {
            $sum: {
                $cond: [
                    {
                        $eq: ["$QA/QC Status", "QC Approved"]
                    },
                    lengthValidation,
                    0
                ]
            }
        },
        REVALIDATED: {
            $sum: {
                $cond: [
                    {
                        $eq: ["$QA/QC Status", "QC Revalidated"]
                    },
                    lengthValidation,
                    0
                ]
            }
        },
        REJECTED: {
            $sum: {
                $cond: [
                    {
                        $eq: ["$QA/QC Status", "QC Rejected"]
                    },
                    lengthValidation,
                    0
                ]
            }
        },
        PENDING: {
            $sum: {
                $cond: [
                    {
                        $eq: ["$QA/QC Status", "QC Pending"]
                    },
                    lengthValidation,
                    0
                ]
            }
        }

    };
}

function lengthWisePipelineQuery(projects, data, lengthWidget, dateRangeKey) {
    console.log(lengthWiseMatchQuery(projects, data, dateRangeKey));
    console.log(lengthWiseGroupQuery(lengthWidget));

    return [
        {
            $match: lengthWiseMatchQuery(projects, data, dateRangeKey)
        },
        {
            $group: lengthWiseGroupQuery(lengthWidget)
        },

    ]
}

async function overAllCustomersData(data, callback) {
    let minimumBarLength = 2;
    try {

        let departmentMatch = {
            isDeleted: false
        };
        let projectMatch = {
            isDeleted: false,
            equipmentType: "MDPE"
        }
        if (data.dateRange) {
            data.dateRange = JSON.parse(data.dateRange)
        }
        if (data.deptId != "All") {
            let projectIds = JSON.parse(data.projectIds);
            departmentMatch._id = ObjectId.createFromHexString(data.deptId);
            projectMatch.departmentId = ObjectId.createFromHexString(data.deptId);
            projectMatch._id = {
                $in: projectIds.map(x => ObjectId.createFromHexString(x))
            }
        };
        let groupQuery = {
            _id: null,
            TOTAL: {
                $sum: 1
            },
            VALIDATED: {
                $sum: {
                    $cond: [
                        {
                            $eq: ["$" + commonFunc.QCStatus.key, commonFunc.QCStatus.approved]
                        },
                        1,
                        0
                    ]
                }
            },
            REVALIDATED: {
                $sum: {
                    $cond: [
                        {
                            $eq: ["$" + commonFunc.QCStatus.key, commonFunc.QCStatus.revalidated]
                        },
                        1,
                        0
                    ]
                }
            },
            REJECTED: {
                $sum: {
                    $cond: [
                        {
                            $eq: ["$" + commonFunc.QCStatus.key, commonFunc.QCStatus.rejected]
                        },
                        1,
                        0
                    ]
                }
            },
            PENDING: {
                $sum: {
                    $cond: [
                        {
                            $eq: ["$" + commonFunc.QCStatus.key, commonFunc.QCStatus.pending]
                        },
                        1,
                        0
                    ]
                }
            }
        };
        const result = await client.db('AGPTRIAL').collection("departments").aggregate([
            {
                $match: departmentMatch
            },
            {
                $group: {
                    _id: null,
                    ga_names: { $push: "$name" }
                }
            },
            {
                $lookup: {
                    from: "Projects",
                    let: {},
                    pipeline: [
                        {
                            $match: projectMatch
                        },
                        {
                            $group: {
                                _id: null,
                                project_ids: { $push: "$_id" },
                                project_names: { $push: "$name" }
                            }
                        }
                    ],
                    as: "projects"
                }
            },
            {
                $unwind: "$projects"
            },
            {
                $project: {
                    ga_names: 1,
                    project_ids: "$projects.project_ids",
                    project_names: "$projects.project_names"
                }
            },
            {
                $lookup: {
                    from: "MDPECustomer",
                    let: {
                        project_ids: "$project_ids"
                    },
                    // pipeline:[{
                    //     $match: {'$expr': { '$in': ['$projectId', '$$project_ids'] }}}
                    // ],
                    // pipeline: lengthWisePipelineQuery({}, data, commonFunc.mdpePipeWidgetIds.consumedLength, "lastUpdatedDate"),

                    pipeline: weldWisePipelineQuery({}, data, groupQuery, "lastUpdatedDate"),

                    as: "MDPELength"
                }
            },
            {
                $unwind: {
                    path: "$MDPELength",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $addFields: {
                    projNames: {
                        $map: {
                            input: "$project_names",
                            as: "projectNames",
                            in: {
                                // $concat: ["<span class='badge bg-light text-dark text-white my-1 mx-1'>", {
                                //     $concat: [{
                                //         $toString: { $add: [1, { "$indexOfArray": ["$project_names", "$$projectNames"] }] }
                                //     }, ".", " ", "$$projectNames"]
                                // }, "</span>"]
                                $concat: ["<span class='badge bg-light text-dark text-white my-1 mx-1'>", "$$projectNames", "</span>"]
                            }
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    data: [
                        {
                            data: [
                                { $cond: ["$MDPELength", "$MDPELength.TOTAL", 0] },
                            ],
                            label: "Total"

                        },
                        {
                            data: [
                                { $cond: ["$MDPELength", "$MDPELength.VALIDATED", 0] },
                            ],
                            label: "Validated"
                        },
                        {
                            data: [
                                { $cond: ["$MDPELength", "$MDPELength.REVALIDATED", 0] },
                            ],
                            label: "Revalidated",
                            // hidden: true
                        },
                        {
                            data: [
                                { $cond: ["$MDPELength", "$MDPELength.REJECTED", 0] },
                            ],
                            label: "Rejected"
                        },
                        {
                            data: [
                                { $cond: ["$MDPELength", "$MDPELength.PENDING", 0] },
                            ],
                            label: "Pending",
                            // hidden: true
                        }
                    ],
                    labels: ["Customer Details"],
                    title: {
                        $cond: {
                            if:
                                { $eq: [data.deptId, "All"] },
                            then: {
                                $concat: [commonFunc.dashBoardConstants.allBreakSpaces, {
                                    $reduce: {
                                        input: "$ga_names",
                                        initialValue: commonFunc.dashBoardConstants.allHeader,
                                        in: {
                                            $cond: {
                                                if: { "$eq": [{ "$indexOfArray": ["$ga_names", "$$this"] }, 0] },
                                                // then: { "$concat": ["$$value", "$$this"] },
                                                // else: { "$concat": ["$$value", ", ", "$$this"] }
                                                then: { "$concat": ["$$value", "<span class='badge bg-light text-dark text-white my-1 mx-1'>", "$$this", "</span>"] },
                                                else: { "$concat": ["$$value", "<span class='badge bg-light text-dark text-white my-1 mx-1'>", "$$this", "</span>"] }

                                            }
                                        }

                                    }
                                }, commonFunc.dashBoardConstants.tagEnd]
                            },
                            else: {
                                $concat: [{
                                    $concat: [commonFunc.dashBoardConstants.gaHeader, commonFunc.dashBoardConstants.gaBreakSpaces, {
                                        $arrayElemAt: [
                                            "$ga_names",
                                            0
                                        ]
                                    }, commonFunc.dashBoardConstants.tagEnd]
                                }, {

                                    $concat: [commonFunc.dashBoardConstants.projectHeader, commonFunc.dashBoardConstants.projectBreakSpaces, {
                                        $reduce: {
                                            input: "$projNames",
                                            initialValue: "",
                                            in: { $concat: ["$$value", "$$this"] }

                                        }
                                    }]
                                }]
                            }
                        }
                    }
                }
            }
        ]).toArray();
        //  function (err, result) {
        if (result.length) {
            callback({ status: commonFunc.statusCodes.successStatusCode, data: result })
        } else {
            let data = [{
                data: [
                    { data: [0, 0, 0, 0, 0], label: "Total"},
                ],
                labels: ["MDPE PIPE Length"]
            }];
            callback({ status: commonFunc.statusCodes.successStatusCode, data: data })
        }
        // })
    } catch (err) {
        let data = [{
            data: [
                { data: [0, 0, 0, 0, 0], label: "Total"},
            ],
            labels: ["MDPE PIPE Length"]
        }];
        callback({ status: commonFunc.statusCodes.successStatusCode, data: data })
    }


}

module.exports = {
    weldWiseActivity: weldWiseActivity,
    lengthWiseActivity: lengthWiseActivity,
    MDPELengthWiseActivity: MDPELengthWiseActivity,
    overAllCustomersData: overAllCustomersData
}