const XLSX = require('xlsx');
const mongodb = require('mongodb');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
var commonFunc = require('../../ExcelDownload/MainFiles/form');
const { MongoClient } = require("mongodb");
let client = new MongoClient(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});
const { ObjectId } = require('bson');


async function getProjectCompletion(datas, callback) {
    let data = { deptId: datas.deptId, projectIds: JSON.parse(datas.projectIds) }
    let steel = await steelProjectsCompletion(data)
    return callback({ status: 200, data: { Steel: steel, Mdpe: await mdpeProjectsCompletion(data) } })
}

// async function getAgewiseDelayStats(callback) {

//     let ageWise = await client.db("AGPTRIAL").collection("Projects").aggregate([
//         {
//             $match: { isDeleted: false }
//         },
//         {
//             $project: {
//                 _id: 1,
//                 name: 1
//             }
//         },
//         {
//             $group: { _id: null, depts: { $push: "$$ROOT" } }
//         },
//         {
//             $unwind: "$depts"
//         },
//         {
//             $lookup: {
//                 from: "Projects",
//                 let: { depId: "$depts._id" },
//                 pipeline: [
//                     {
//                         $match:
//                         {
//                             $expr:
//                             {
//                                 $and: [
//                                     { $eq: ["$isDeleted", false] },
//                                     { $eq: ["$departmentId", "$$depId"] }
//                                 ]
//                             }
//                         }
//                     },
//                     {
//                         $addFields: {
//                             daysCount: { $divide: [{ $subtract: ["$endDate", "$estimatedEndDate"] }, 86400000] }
//                         }
//                     },
//                     {
//                         $project: {
//                             _id: 0,
//                             name: 1,
//                             daysCount: { $cond: [{ $gt: [round("$daysCount"), 0] }, round("$daysCount"), 0] }
//                         }
//                     },
//                     {
//                         $facet: {
//                             "TotalCount": [
//                                 { $count: 'TotalCount' }
//                             ],
//                             "NoDelay": [
//                                 {
//                                     $match: {
//                                         $expr: { $lte: ["$daysCount", 0] }
//                                     }
//                                 }, {
//                                     $count: 'NoDelay'
//                                 }
//                             ],
//                             "0to3MONTHS": [
//                                 {
//                                     $match: {
//                                         $expr: {
//                                             $and: [
//                                                 { $gt: ["$daysCount", 0] },
//                                                 { $lte: ["$daysCount", 90] }
//                                             ]
//                                         }
//                                     }
//                                 }, {
//                                     $count: '0to3MONTHS'
//                                 }
//                             ],
//                             "3to6MONTHS": [
//                                 {
//                                     $match: {
//                                         $expr: {
//                                             $and: [
//                                                 { $gt: ["$daysCount", 90] },
//                                                 { $lte: ["$daysCount", 180] }
//                                             ]
//                                         }
//                                     }
//                                 }, {
//                                     $count: '3to6MONTHS'
//                                 }
//                             ],
//                             "6to12MONTHS": [
//                                 {
//                                     $match: {
//                                         $expr: {
//                                             $and: [
//                                                 { $gt: ["$daysCount", 180] },
//                                                 { $lte: ["$daysCount", 365] }
//                                             ]
//                                         }
//                                     }
//                                 }, {
//                                     $count: '6to12MONTHS'
//                                 }
//                             ],
//                             "morethan12MONTHS": [
//                                 {
//                                     $match: {
//                                         $expr: { $gt: ["$daysCount", 365] }
//                                     }
//                                 }, {
//                                     $count: 'morethan12MONTHS'
//                                 }
//                             ]
//                         }
//                     },
//                     {
//                         $project: {
//                             "TotalCount": { $cond: { if: { $arrayElemAt: ['$TotalCount.TotalCount', 0] }, then: { $arrayElemAt: ['$TotalCount.TotalCount', 0] }, else: 0 } },
//                             "NoDelay": { $cond: { if: { $arrayElemAt: ['$NoDelay.NoDelay', 0] }, then: { $arrayElemAt: ['$NoDelay.NoDelay', 0] }, else: 0 } },

//                             "0to3MONTHS": { $cond: { if: { $arrayElemAt: ['$0to3MONTHS.0to3MONTHS', 0] }, then: { $arrayElemAt: ['$0to3MONTHS.0to3MONTHS', 0] }, else: 0 } },
//                             "3to6MONTHS": { $cond: { if: { $arrayElemAt: ['$3to6MONTHS.3to6MONTHS', 0] }, then: { $arrayElemAt: ['$3to6MONTHS.3to6MONTHS', 0] }, else: 0 } },
//                             "6to12MONTHS": { $cond: { if: { $arrayElemAt: ['$6to12MONTHS.6to12MONTHS', 0] }, then: { $arrayElemAt: ['$6to12MONTHS.6to12MONTHS', 0] }, else: 0 } },
//                             "morethan12MONTHS": { $cond: { if: { $arrayElemAt: ['$morethan12MONTHS.morethan12MONTHS', 0] }, then: { $arrayElemAt: ['$morethan12MONTHS.morethan12MONTHS', 0] }, else: 0 } },
//                         }
//                     },
//                 ],
//                 as: "Projects"
//             }
//         },
//         { $unwind: "$Projects" },
//         {
//             $project: {
//                 "_id": "$depts._id",
//                 "name": "$depts.name",
//                 "0to3MONTHS": "$Projects.0to3MONTHS",
//                 "3to6MONTHS": "$Projects.3to6MONTHS",
//                 "6to12MONTHS": "$Projects.6to12MONTHS",
//                 "morethan12MONTHS": "$Projects.morethan12MONTHS"
//             }
//         },
//         {
//             $group: {
//                 _id: null,
//                 "0to3MONTHS": { "$push": "$0to3MONTHS" },
//                 "3to6MONTHS": { "$push": "$3to6MONTHS" },
//                 "6to12MONTHS": { "$push": "$6to12MONTHS" },
//                 "morethan12MONTHS": { "$push": "$morethan12MONTHS" },
//                 "labels": { "$push": "$name" }
//             }
//         },
//         {
//             $project: {
//                 "_id": null,
//                 "labels": 1,
//                 "0to3MONTHS": 1,
//                 "3to6MONTHS": 1,
//                 "6to12MONTHS": "1",
//                 "morethan12MONTHS": 1,
//                 // "title": {
//                 //     $concat: [commonFunc.dashBoardConstants.allBreakSpaces, {
//                 //         $reduce: {
//                 //             input: "$labels",
//                 //             initialValue: commonFunc.dashBoardConstants.allHeader,
//                 //             in: {
//                 //                 $cond: {
//                 //                     if: { "$eq": [{ "$indexOfArray": ["$labels", "$$this"] }, 0] },
//                 //                     // then: { "$concat": ["$$value", "$$this"] },
//                 //                     // else: { "$concat": ["$$value", ", ", "$$this"] }
//                 //                     then: { "$concat": ["$$value", "<span class='badge bg-light text-dark text-white my-1 mx-1'>", "$$this", "</span>"] },
//                 //                     else: { "$concat": ["$$value", "<span class='badge bg-light text-dark text-white my-1 mx-1'>", "$$this", "</span>"] }
//                 //                 }
//                 //             }

//                 //         }
//                 //     }, commonFunc.dashBoardConstants.tagEnd]
//                 // }
//             }
//         },
//     ]).toArray();
//     if (ageWise.length == 0) {
//         callback({ "message": "No Data found", "status": 204 });
//     } else {
//         let agewiseStats = ageWise[0];
//         let data = [];
//         data.push({ "data": agewiseStats["0to3MONTHS"], label: '0-3 MONTHS', stack: 'a' });
//         data.push({ "data": agewiseStats["3to6MONTHS"], label: '3-6 MONTHS', stack: 'a' });
//         data.push({ "data": agewiseStats["6to12MONTHS"], label: '6-12 MONTHS', stack: 'a' });
//         data.push({ "data": agewiseStats["morethan12MONTHS"], label: '>12 MONTHS', stack: 'a' });

//         callback({ "data": data, "labels": agewiseStats["labels"], "message": "Data found", "status": 200 });
//     }
//     // })
// }

// function performAggregation() {
//     // Step 1: Connect to the "test" database and the "Projects" collection
//     let db = connectToDatabase("AGPTRIAL");
//     let projectsCollection = db.getCollection("Projects");

//     // Step 2: Match all projects where "isDeleted" is false
//     let matchedProjects = projectsCollection.find({ isDeleted: false });

//     // Step 3: Project only "_id" and "name" fields
//     let projectedProjects = matchedProjects.map(project => {
//         return { _id: project._id, name: project.name };
//     });

//     // Step 4: Perform a lookup to get related project data
//     let projectDataLookup = projectedProjects.map(project => {
//         let projectData = projectsCollection.aggregate([
//             { match: { departmentId: project._id, equipmentType: "Steel", isDeleted: false } },
//             { group: { _id: null, project_ids: push("$id"), allProjectsLength: sum("$projectlength") } }
//         ]);
//         return { 
//             ...project, 
//             project_data: projectData.length ? projectData[0] : { project_ids: [], allProjectsLength: 0 } 
//         };
//     });

//     // Step 5: Perform a lookup on "ActivityBackfilling" for backfilling length
//     let backfillingDataLookup = projectDataLookup.map(project => {
//         let backfillingData = db.getCollection("ActivityBackfilling").aggregate([
//             { match: { projectId: { $in: project.project_data.project_ids } } },
//             { group: { _id: null, backfilling_length: sum(convertToDecimal(commonFunc.backFillingWidgetIds.sectionLength)) } }
//         ]);
//         return { 
//             ...project, 
//             backfilling_data: backfillingData.length ? backfillingData[0] : { backfilling_length: 0 } 
//         };
//     });

//     // Step 6: Perform a lookup on "ActivityCrossings" for HDD length
//     let hddDataLookup = backfillingDataLookup.map(project => {
//         let hddData = db.getCollection("ActivityCrossings").aggregate([
//             { match: { projectId: { $in: project.project_data.project_ids } } },
//             { group: { _id: null, hdd_length: sum(convertToDecimal(commonFunc.crossingTestWidgetIds.crossingLength)) } }
//         ]);
//         return { 
//             ...project, 
//             hdd_data: hddData.length ? hddData[0] : { hdd_length: 0 } 
//         };
//     });

//     // Step 7: Add calculated fields
//     let calculatedFields = hddDataLookup.map(project => {
//         let projectLength = project.project_data.allProjectsLength || 0;
//         let backfillingLength = project.backfilling_data.backfilling_length || 0;
//         let hddLength = project.hdd_data.hdd_length || 0;

//         let percentage = projectLength === 0 
//             ? 0 
//             : ((backfillingLength + hddLength) / (projectLength * 1000)) * 100;

//         return {
//             name: project.name,
//             projectlength: roundToTwoDecimals(projectLength),
//             backfilling_length: roundToTwoDecimals(backfillingLength / 10),
//             hdd_length: roundToTwoDecimals(hddLength / 10),
//             percentage: roundToTwoDecimals(percentage)
//         };
//     });

//     // Step 8: Group results into labels and data arrays
//     let groupedResults = calculatedFields.reduce((result, project) => {
//         result.labels.push(project.name);
//         result.data.push(project.percentage);
//         return result;
//     }, { labels: [], data: [] });

//     // Step 9: Return the final grouped result
//     return groupedResults;
// }


// async function steelProjectsCompletion() {

//     let result=  await client.db("AGPPProject").collection("departments").aggregate([
//           {
//               $match: {
//                   "isDeleted": false
//               }
//           },
//           {
//               $project: {
//                   "_id": 1,
//                   "name": 1
//               }
//           },
//           {
//               $lookup: {
//                   from: "Projects",
//                   let: {
//                       department_id: "$_id"
//                   },
//                   pipeline: [
//                       {
//                           $match: {
//                               $expr: {
//                                   $eq: ["$departmentId", "$$department_id"]
//                               },
//                               "equipmentType": "Steel",
//                               "isDeleted": false
//                           }
//                       },
//                       {
//                           $group: {
//                               _id: null,
//                               project_ids: { $push: "$_id" },
//                               allProjectsLength: { $sum: "$projectlength" }
//                           }
//                       }
//                   ],
//                   as: "project_data"
//               }
//           },
//           {
//               $unwind: {
//                   path: "$project_data",
//                   preserveNullAndEmptyArrays: true
//               }
//           },
//           {
//               $addFields: {
//                   project_data: {
//                       $cond: {
//                           if: "$project_data",
//                           then: "$project_data",
//                           else: {
//                               "project_ids": [],
//                               "allProjectsLength": 0
//                           }
//                       }
//                   }
//               }
//           },
//           {
//               $lookup: {
//                   from: "ActivityBackfilling",
//                   let: {
//                       project_data: "$project_data"
//                   },
//                   pipeline: [
//                       {
//                           $match: {
//                               $expr: {
//                                   $in: ["$projectId", "$$project_data.project_ids"]
//                               }
//                           }
//                       },
//                       {
//                           $group: {
//                               _id: null,
//                               backfilling_length: { $sum: { $toDecimal: "$" + commonFunc.backFillingWidgetIds.sectionLength } }
//                           }
//                       }
//                   ],
//                   as: "backfilling_data"
//               }
//           },
//           {
//               $unwind: {
//                   path: "$backfilling_data",
//                   preserveNullAndEmptyArrays: true
//               }
//           },
//           {
//               $addFields: {
//                   projectlength: "$project_data.allProjectsLength",
//                   backfilling_length: {
//                       $cond: { if: "$backfilling_data", then: "$backfilling_data.backfilling_length", else: 0 }
//                   }
//               }
//           },
//           {
//               $lookup: {
//                   from: "ActivityCrossings",
//                   let: {
//                       project_data: "$project_data"
//                   },
//                   pipeline: [
//                       {
//                           $match: {
//                               $expr: {
//                                   $in: ["$projectId", "$$project_data.project_ids"]
//                               }
//                           }
//                       },
//                       {
//                           $group: {
//                               _id: null,
//                               hdd_length: { $sum: { $toDecimal: "$" + commonFunc.crossingTestWidgetIds.crossingLength } }
//                           }
//                       }
//                   ],
//                   as: "crossing_hdd_data"
//               }
//           },
//           {
//               $unwind: {
//                   path: "$crossing_hdd_data",
//                   preserveNullAndEmptyArrays: true
//               }
//           },
//           {
//               $addFields: {
//                   hdd_length: {
//                       $cond: { if: "$crossing_hdd_data", then: "$crossing_hdd_data.hdd_length", else: 0 }
//                   }
//               }
//           },
//           {
//               $project: {
//                   name: "$name",
//                   projectlength: {
//                       $divide: [
//                           {
//                               $toInt: {
//                                   $multiply: ["$projectlength", 100]
//                               }
//                           },
//                           100
//                       ]
//                   },
//                   backfilling_length: {
//                       $divide: [
//                           {
//                               $toInt: {
//                                   $divide: ["$backfilling_length", 10]
//                               }
//                           },
//                           100
//                       ]
//                   },
//                   hdd_length: {
//                       $divide: [
//                           {
//                               $toInt: {
//                                   $divide: ["$hdd_length", 10]
//                               }
//                           },
//                           100
//                       ]
//                   },
//                   percentage: {
//                       $cond: {
//                           if: { $eq: ["$projectlength", 0] },
//                           then: 0,
//                           else: {
//                               $divide: [
//                                   {
//                                       $toInt: {
//                                           $multiply: [
//                                               {
//                                                   $divide: [
//                                                       { $add: ["$backfilling_length", "$hdd_length"] },
//                                                       {
//                                                           $multiply: ["$projectlength", 1000]
//                                                       }
//                                                   ]
//                                               },
//                                               10000
//                                           ]
//                                       }
//                                   },
//                                   100
//                               ]
//                           }
//                       }
//                   }
//               }
//           },
//           {
//               $group: {
//                   _id: null,
//                   labels: { $push: "$name" },
//                   data: { $push: "$percentage" }
//               }
//           },
//           {
//               $project: {
//                   _id: 0,
//                   data: 1,
//                   labels: 1
//               }
//           }
//       ]).toArray();
//       if (result.length) {
//         const mergedResult = result[0].labels.map((label, index) => {
//           return { value: result[0].data[index],project:label };
//       });
//           return mergedResult;
//       } else {
//           return [];
//       }
// }

// async function MdpeProjectsCompletion() {
//     let result=  await client.db("AGPPProject").collection("departments").aggregate([
//       {
//           $match: {
//               "isDeleted": false
//           }
//       },
//       {
//           $project: {
//               "_id": 1,
//               "name": 1
//           }
//       },
//       {
//           $lookup: {
//               from: "Projects",
//               let: {
//                   department_id: "$_id"
//               },
//               pipeline: [
//                   {
//                       $match: {
//                           $expr: {
//                               $eq: ["$departmentId", "$$department_id"]
//                           },
//                           "equipmentType": "MDPE",
//                           "isDeleted": false
//                       }
//                   },
//                   {
//                       $group: {
//                           _id: null,
//                           project_ids: { $push: "$_id" },
//                           allProjectsLength: { $sum: "$projectlength" }
//                       }
//                   }
//               ],
//               as: "project_data"
//           }
//       },
//       {
//           $unwind: {
//               path: "$project_data",
//               preserveNullAndEmptyArrays: true
//           }
//       },
//       {
//           $addFields: {
//               project_data: {
//                   $cond: {
//                       if: "$project_data",
//                       then: "$project_data",
//                       else: {
//                           "project_ids": [],
//                           "allProjectsLength": 0
//                       }
//                   }
//               }
//           }
//       },
//       {
//           $lookup: {
//               from: "MDPEPipe",
//               let: {
//                   project_data: "$project_data"
//               },
//               pipeline: [
//                   {
//                       $match: {
//                           $expr: {
//                               $in: ["$projectId", "$$project_data.project_ids"]
//                           }
//                       }
//                   },
//                   {
//                       $group: {
//                           _id: null,
//                           consumed_length: { $sum: { $toDecimal: "$" + commonFunc.mdpePipeWidgetIds.consumedLength } }
//                       }
//                   }
//               ],
//               as: "coil_data"
//           }
//       },
//       {
//           $unwind: {
//               path: "$coil_data",
//               preserveNullAndEmptyArrays: true
//           }
//       },
//       {
//           $addFields: {
//               projectlength: "$project_data.allProjectsLength",
//               consumed_length: {
//                   $cond: { if: "$coil_data", then: "$coil_data.consumed_length", else: 0 }
//               }
//           }
//       },
//       {
//           $project: {
//               name: "$name",
//               projectlength: {
//                   $divide: [
//                       {
//                           $toInt: {
//                               $multiply: ["$projectlength", 100]
//                           }
//                       },
//                       100
//                   ]
//               },
//               consumed_length: {
//                   $divide: [
//                       {
//                           $toInt: {
//                               $divide: ["$consumed_length", 10]
//                           }
//                       },
//                       100
//                   ]
//               },
//               percentage: {
//                   $cond: {
//                       if: { $eq: ["$projectlength", 0] },
//                       then: 0,
//                       else: {
//                           $divide: [
//                               {
//                                   $toInt: {
//                                       $multiply: [
//                                           {
//                                               $divide: [
//                                                   "$consumed_length",
//                                                   {
//                                                       $multiply: ["$projectlength", 1000]
//                                                   }
//                                               ]
//                                           },
//                                           10000
//                                       ]
//                                   }
//                               },
//                               100
//                           ]
//                       }
//                   }
//               }
//           }
//       },
//       {
//           $group: {
//               _id: null,
//               labels: { $push: "$name" },
//               data: { $push: "$percentage" }
//           }
//       },
//       {
//           $project: {
//               _id: 0,
//               labels: 1,
//               data: 1,
//           }
//       }
//   ]).toArray();
//   if (result.length) {
//     const mergedResult = result[0].labels.map((label, index) => {
//       return { value: result[0].data[index],project:label };
//   });
//       return mergedResult;
//   } else {
//       return [];
//   }
// }





function round(valueExpression, decimals) {
    var multiplier = Math.pow(10, decimals || 0);

    if (multiplier === 1) { // zero decimals
        return {
            $let: {
                vars: {
                    valAdjusted: {
                        $add: [
                            valueExpression,
                            { $cond: [{ $gte: [valueExpression, 0] }, 0.5, -0.5] }
                        ]
                    }
                },
                in: {
                    $subtract: ['$$valAdjusted', { $mod: ['$$valAdjusted', 1] }]
                }
            }
        };
    }

    return {
        $let: {
            vars: {
                valAdjusted: {
                    $add: [
                        { $multiply: [valueExpression, multiplier] },
                        { $cond: [{ $gte: [valueExpression, 0] }, 0.5, -0.5] }
                    ]
                }
            },
            in: {
                $divide: [
                    { $subtract: ['$$valAdjusted', { $mod: ['$$valAdjusted', 1] }] },
                    multiplier
                ]
            }
        }
    };
}



async function steelProjectsCompletion(data) {
    try {
        if (data.deptId == "All") {
            let result = await client.db("AGPTRIAL").collection("departments").aggregate([
                {
                    $match: {
                        "isDeleted": false
                    }
                },
                {
                    $project: {
                        "_id": 1,
                        "name": 1
                    }
                },
                {
                    $lookup: {
                        from: "Projects",
                        let: {
                            department_id: "$_id"
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $eq: ["$departmentId", "$$department_id"]
                                    },
                                    "equipmentType": "Steel",
                                    "isDeleted": false
                                }
                            },
                            {
                                $group: {
                                    _id: null,
                                    project_ids: { $push: "$_id" },
                                    allProjectsLength: { $sum: "$projectlength" }
                                }
                            }
                        ],
                        as: "project_data"
                    }
                },
                {
                    $unwind: {
                        path: "$project_data",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $addFields: {
                        project_data: {
                            $cond: {
                                if: "$project_data",
                                then: "$project_data",
                                else: {
                                    "project_ids": [],
                                    "allProjectsLength": 0
                                }
                            }
                        }
                    }
                },
                {
                    $lookup: {
                        from: "ActivityBackfilling",
                        let: {
                            project_data: "$project_data"
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $in: ["$projectId", "$$project_data.project_ids"]
                                    }
                                }
                            },
                            {
                                $group: {
                                    _id: null,
                                    backfilling_length: { $sum: { $toDecimal: "$" + commonFunc.backFillingWidgetIds.sectionLength } }
                                }
                            }
                        ],
                        as: "backfilling_data"
                    }
                },
                {
                    $unwind: {
                        path: "$backfilling_data",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $addFields: {
                        projectlength: "$project_data.allProjectsLength",
                        backfilling_length: {
                            $cond: { if: "$backfilling_data", then: "$backfilling_data.backfilling_length", else: 0 }
                        }
                    }
                },
                {
                    $lookup: {
                        from: "ActivityCrossings",
                        let: {
                            project_data: "$project_data"
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $in: ["$projectId", "$$project_data.project_ids"]
                                    }
                                }
                            },
                            {
                                $group: {
                                    _id: null,
                                    hdd_length: { $sum: { $toDecimal: "$" + commonFunc.crossingTestWidgetIds.crossingLength } }
                                }
                            }
                        ],
                        as: "crossing_hdd_data"
                    }
                },
                {
                    $unwind: {
                        path: "$crossing_hdd_data",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $addFields: {
                        hdd_length: {
                            $cond: { if: "$crossing_hdd_data", then: "$crossing_hdd_data.hdd_length", else: 0 }
                        }
                    }
                },
                {
                    $project: {
                        name: "$name",
                        projectlength: {
                            $divide: [
                                {
                                    $toInt: {
                                        $multiply: ["$projectlength", 100]
                                    }
                                },
                                100
                            ]
                        },
                        backfilling_length: {
                            $divide: [
                                {
                                    $toInt: {
                                        $divide: ["$backfilling_length", 10]
                                    }
                                },
                                100
                            ]
                        },
                        hdd_length: {
                            $divide: [
                                {
                                    $toInt: {
                                        $divide: ["$hdd_length", 10]
                                    }
                                },
                                100
                            ]
                        },
                        percentage: {
                            $cond: {
                                if: { $eq: ["$projectlength", 0] },
                                then: 0,
                                else: {
                                    $divide: [
                                        {
                                            $toInt: {
                                                $multiply: [
                                                    {
                                                        $divide: [
                                                            { $add: ["$backfilling_length", "$hdd_length"] },
                                                            {
                                                                $multiply: ["$projectlength", 1000]
                                                            }
                                                        ]
                                                    },
                                                    10000
                                                ]
                                            }
                                        },
                                        100
                                    ]
                                }
                            }
                        }
                    }
                },
                {
                    $group: {
                        _id: null,
                        labels: { $push: "$name" },
                        data: { $push: "$percentage" }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        data: 1,
                        labels: 1
                    }
                }
            ]).toArray();
            if (result.length) {
                const mergedResult = result[0].labels.map((label, index) => {
                    return { value: result[0].data[index], project: label, name: label };
                });
                return mergedResult;
            } else {
                return [];
            }


        }
        else {
            let fetchTasksQuery = {
                "departmentId": ObjectId.createFromHexString(data.deptId),
                "isDeleted": false,
                "equipmentType": "Steel"
            };
            fetchTasksQuery._id = {
                $in: data.projectIds.map(x => ObjectId.createFromHexString(x))
            }
            let result = await client.db("AGPTRIAL").collection("Projects").aggregate([
                {
                    $match: fetchTasksQuery
                },
                {
                    $project: {
                        _id: 1,
                        name: 1,
                        departmentId: 1,
                        projectlength: 1,
                        shortname: 1
                    }
                },
                {
                    $lookup: {
                        from: "ActivityBackfilling",
                        let: {
                            project_id: "$_id"
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $eq: ["$projectId", "$$project_id"]
                                    }
                                }
                            },
                            {
                                $group: {
                                    _id: "$projectId",
                                    backfilling_length: { $sum: { $toDecimal: "$" + commonFunc.backFillingWidgetIds.sectionLength } }
                                }
                            }
                        ],
                        as: "backfilling_data"
                    }
                },
                {
                    $lookup: {
                        from: "departments",
                        let: {
                            departmentId: "$departmentId",
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $eq: ["$_id", "$$departmentId"]
                                    }
                                }
                            },
                            {
                                $project: {
                                    _id: 0,
                                    name: 1
                                }
                            }
                        ],
                        as: "GA_name"
                    }
                },
                {
                    $unwind: {
                        path: "$backfilling_data",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $addFields: {
                        backfilling_length: {
                            $cond: { if: "$backfilling_data", then: "$backfilling_data.backfilling_length", else: 0 }
                        },
                        projectlength_inmeters: {
                            $multiply: ["$projectlength", 1000]
                        }
                    }
                },
                {
                    $lookup: {
                        from: "ActivityCrossings",
                        let: {
                            project_id: "$_id"
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $eq: ["$projectId", "$$project_id"]
                                    }
                                }
                            },
                            {
                                $group: {
                                    _id: null,
                                    hdd_length: { $sum: { $toDecimal: "$" + commonFunc.crossingTestWidgetIds.crossingLength } }
                                }
                            }
                        ],
                        as: "crossing_hdd_data"
                    }
                },
                {
                    $unwind: {
                        path: "$crossing_hdd_data",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $addFields: {
                        hdd_length: {
                            $cond: { if: "$crossing_hdd_data", then: "$crossing_hdd_data.hdd_length", else: 0 }
                        }
                    }
                },
                {
                    $project: {
                        "projectName": "$name",
                        "gaName": "$GA_name.name",
                        "projectlength": {
                            $divide: [
                                {
                                    $toInt: {
                                        $multiply: ["$projectlength", 100]
                                    }
                                },
                                100
                            ]
                        },
                        "backfilling_length": {
                            $divide: [
                                {
                                    $toInt: {
                                        $divide: ["$backfilling_length", 10]
                                    }
                                },
                                100
                            ]
                        },
                        "hdd_length": {
                            $divide: [
                                {
                                    $toInt: {
                                        $divide: ["$hdd_length", 10]
                                    }
                                },
                                100
                            ]
                        },
                        "percentage": {
                            $divide: [
                                {
                                    $toInt: {
                                        $multiply: [
                                            {
                                                $divide: [
                                                    { $add: ["$backfilling_length", "$hdd_length"] },
                                                    "$projectlength_inmeters"
                                                ]
                                            },
                                            10000
                                        ]
                                    }
                                },
                                100
                            ]
                        },
                        "shortname": "$shortname"  // Ensure shortname is available in each item
                    }
                },
                {
                    $group: {
                        _id: "$gaName",
                        labels: {
                            $push: {
                                $cond: {
                                    if: "$projectName",
                                    then: "$projectName",
                                    else: ""
                                }
                            }
                        },
                        shortnames: { $push: "$shortname" },  // Push shortname for each project
                        data: { $push: "$percentage" },
                        title: { $push: "$projectName" }
                    }
                },
                {
                    $addFields: {
                        projNames: {
                            $map: {
                                input: "$title",
                                as: "projectNames",
                                in: {
                                    $concat: ["<span class='badge bg-light text-dark text-white my-1 mx-1'>", "$$projectNames", "</span>"]
                                }
                            }
                        }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        data: 1,
                        labels: 1,
                        shortnames: 1  // Now return shortnames array
                    }
                }
            ]).toArray();
            // const result = await client
            //     .db("AGPTRIAL")
            //     .collection("departments")
            //     .aggregate([
            //         {
            //             $match: { isDeleted: false }
            //         },
            //         {
            //             $project: {
            //                 _id: 1,
            //                 name: 1
            //             }
            //         },
            //         {
            //             $lookup: {
            //                 from: "Projects",
            //                 let: { department_id: "$_id" },
            //                 pipeline: [
            //                     {
            //                         $match: {
            //                             $expr: {
            //                                 $eq: ["$departmentId", "$$department_id"]
            //                             },
            //                             equipmentType: "Steel",
            //                             isDeleted: false
            //                         }
            //                     },
            //                     {
            //                         $group: {
            //                             _id: null,
            //                             project_ids: { $push: "$_id" },
            //                             allProjectsLength: { $sum: "$projectlength" },
            //                             projectShortNames: { $push: "$shortnames" } 
            //                         }
            //                     }
            //                 ],
            //                 as: "project_data"
            //             }
            //         },
            //         {
            //             $unwind: {
            //                 path: "$project_data",
            //                 preserveNullAndEmptyArrays: true
            //             }
            //         },
            //         {
            //             $addFields: {
            //                 project_data: {
            //                     $cond: {
            //                         if: "$project_data",
            //                         then: "$project_data",
            //                         else: {
            //                             project_ids: [],
            //                             allProjectsLength: 0
            //                         }
            //                     }
            //                 }
            //             }
            //         },
            //         {
            //             $lookup: {
            //                 from: "ActivityBackfilling",
            //                 let: { project_data: "$project_data" },
            //                 pipeline: [
            //                     {
            //                         $match: {
            //                             $expr: {
            //                                 $in: ["$projectId", "$$project_data.project_ids"]
            //                             }
            //                         }
            //                     },
            //                     {
            //                         $group: {
            //                             _id: null,
            //                             backfilling_length: {
            //                                 $sum: {
            //                                     $convert: {
            //                                         input: "$" + commonFunc.backFillingWidgetIds.sectionLength,
            //                                         to: "decimal",
            //                                         onError: { $literal: 0 },
            //                                         onNull: { $literal: 0 }
            //                                     }
            //                                 }
            //                             }
            //                         }
            //                     }
            //                 ],
            //                 as: "backfilling_data"
            //             }
            //         },
            //         {
            //             $unwind: {
            //                 path: "$backfilling_data",
            //                 preserveNullAndEmptyArrays: true
            //             }
            //         },
            //         {
            //             $addFields: {
            //                 projectlength: "$project_data.allProjectsLength",
            //                 backfilling_length: {
            //                     $cond: {
            //                         if: "$backfilling_data",
            //                         then: "$backfilling_data.backfilling_length",
            //                         else: 0
            //                     }
            //                 }
            //             }
            //         },
            //         {
            //             $lookup: {
            //                 from: "ActivityCrossings",
            //                 let: { project_data: "$project_data" },
            //                 pipeline: [
            //                     {
            //                         $match: {
            //                             $expr: {
            //                                 $in: ["$projectId", "$$project_data.project_ids"]
            //                             }
            //                         }
            //                     },
            //                     {
            //                         $group: {
            //                             _id: null,
            //                             hdd_length: {
            //                                 $sum: {
            //                                     $convert: {
            //                                         input: "$" + commonFunc.crossingTestWidgetIds.crossingLength,
            //                                         to: "decimal",
            //                                         onError: { $literal: 0 },
            //                                         onNull: { $literal: 0 }
            //                                     }
            //                                 }
            //                             }
            //                         }
            //                     }
            //                 ],
            //                 as: "crossing_hdd_data"
            //             }
            //         },
            //         {
            //             $unwind: {
            //                 path: "$crossing_hdd_data",
            //                 preserveNullAndEmptyArrays: true
            //             }
            //         },
            //         {
            //             $addFields: {
            //                 hdd_length: {
            //                     $cond: {
            //                         if: "$crossing_hdd_data",
            //                         then: "$crossing_hdd_data.hdd_length",
            //                         else: 0
            //                     }
            //                 }
            //             }
            //         },
            //         {
            //             // Convert and avoid empty-string issues in your final arithmetic
            //             $project: {
            //                 name: "$name",
                            
            //                 projectlength: {
            //                     $divide: [
            //                         {
            //                             $convert: {
            //                                 input: { $multiply: ["$projectlength", 100] },
            //                                 to: "int",
            //                                 onError: 0,
            //                                 onNull: 0
            //                             }
            //                         },
            //                         100
            //                     ]
            //                 },
            //                 backfilling_length: {
            //                     $divide: [
            //                         {
            //                             $convert: {
            //                                 input: { $divide: ["$backfilling_length", 10] },
            //                                 to: "int",
            //                                 onError: 0,
            //                                 onNull: 0
            //                             }
            //                         },
            //                         100
            //                     ]
            //                 },
            //                 hdd_length: {
            //                     $divide: [
            //                         {
            //                             $convert: {
            //                                 input: { $divide: ["$hdd_length", 10] },
            //                                 to: "int",
            //                                 onError: 0,
            //                                 onNull: 0
            //                             }
            //                         },
            //                         100
            //                     ]
            //                 },
            //                 percentage: {
            //                     $cond: {
            //                         if: { $eq: ["$projectlength", 0] },
            //                         then: 0,
            //                         else: {
            //                             $divide: [
            //                                 {
            //                                     $convert: {
            //                                         input: {
            //                                             $multiply: [
            //                                                 {
            //                                                     $divide: [
            //                                                         { $add: ["$backfilling_length", "$hdd_length"] },
            //                                                         { $multiply: ["$projectlength", 1000] }
            //                                                     ]
            //                                                 },
            //                                                 10000
            //                                             ]
            //                                         },
            //                                         to: "int",
            //                                         onError: 0,
            //                                         onNull: 0
            //                                     }
            //                                 },
            //                                 100
            //                             ]
            //                         }
            //                     }
            //                 }
            //             }
            //         },
            //         {
            //             $group: {
            //                 _id: null,
            //                 labels: { $push: "$name" },
            //                 data: { $push: "$percentage" }
            //             }
            //         },
            //         {
            //             $project: {
            //                 _id: 0,
            //                 data: 1,
            //                 labels: 1
            //             }
            //         }
            //     ])
            //     .toArray();



            if (result.length) {
                const mergedResult = result[0].labels.map((label, index) => {
                    return { value: result[0].data[index], project: label, name: result[0].shortnames[index] };
                });
                return mergedResult;
            } else {
                return [];
            }
        }
    } catch (err) {
        console.log(err);
        return [];
    }

}

async function mdpeProjectsCompletion(data) {
    try {
        if (data.deptId == "All") {
            let result = await client.db("AGPTRIAL").collection("departments").aggregate([
                {
                    $match: {
                        "isDeleted": false,
                    }
                },
                {
                    $project: {
                        "_id": 1,
                        "name": 1
                    }
                },
                {
                    $lookup: {
                        from: "Projects",
                        let: {
                            department_id: "$_id"
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $eq: ["$departmentId", "$$department_id"]
                                    },
                                    "equipmentType": "MDPE",
                                    "isDeleted": false
                                }
                            },
                            {
                                $group: {
                                    _id: null,
                                    project_ids: { $push: "$_id" },
                                    allProjectsLength: { $sum: "$projectlength" }
                                }
                            }
                        ],
                        as: "project_data"
                    }
                },
                {
                    $unwind: {
                        path: "$project_data",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $addFields: {
                        project_data: {
                            $cond: {
                                if: "$project_data",
                                then: "$project_data",
                                else: {
                                    "project_ids": [],
                                    "allProjectsLength": 0
                                }
                            }
                        }
                    }
                },
                {
                    $lookup: {
                        from: "MDPEPipe",
                        let: {
                            project_data: "$project_data"
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $in: ["$projectId", "$$project_data.project_ids"]
                                    }
                                }
                            },
                            {
                                $group: {
                                    _id: null,
                                    consumed_length: { $sum: { $toDecimal: "$" + commonFunc.mdpePipeWidgetIds.consumedLength } }
                                }
                            }
                        ],
                        as: "coil_data"
                    }
                },
                {
                    $unwind: {
                        path: "$coil_data",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $addFields: {
                        projectlength: "$project_data.allProjectsLength",
                        consumed_length: {
                            $cond: { if: "$coil_data", then: "$coil_data.consumed_length", else: 0 }
                        }
                    }
                },
                {
                    $project: {
                        name: "$name",
                        projectlength: {
                            $divide: [
                                {
                                    $toInt: {
                                        $multiply: ["$projectlength", 100]
                                    }
                                },
                                100
                            ]
                        },
                        consumed_length: {
                            $divide: [
                                {
                                    $toInt: {
                                        $divide: ["$consumed_length", 10]
                                    }
                                },
                                100
                            ]
                        },
                        percentage: {
                            $cond: {
                                if: { $eq: ["$projectlength", 0] },
                                then: 0,
                                else: {
                                    $divide: [
                                        {
                                            $toInt: {
                                                $multiply: [
                                                    {
                                                        $divide: [
                                                            "$consumed_length",
                                                            {
                                                                $multiply: ["$projectlength", 1000]
                                                            }
                                                        ]
                                                    },
                                                    10000
                                                ]
                                            }
                                        },
                                        100
                                    ]
                                }
                            }
                        }
                    }
                },
                {
                    $group: {
                        _id: null,
                        labels: { $push: "$name" },
                        data: { $push: "$percentage" }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        labels: 1,
                        data: 1,
                    }
                }
            ]).toArray();
            if (result.length) {
                const mergedResult = result[0].labels.map((label, index) => {
                    return { value: result[0].data[index], project: label, name: label };
                });
                return mergedResult;
            } else {
                return [];
            }
        }
        // GA wise Steel Project Completion percentage 
        else {
            let fetchTasksQuery = {
                "departmentId": ObjectId.createFromHexString(data.deptId),
                "isDeleted": false,
                "equipmentType": "MDPE"
            };
            fetchTasksQuery._id = {
                $in: data.projectIds.map(x => ObjectId.createFromHexString(x))
            }
            let result = await client.db("AGPTRIAL").collection("Projects").aggregate([
                {
                    $match: fetchTasksQuery
                },
                {
                    $project: {
                        _id: 1,
                        name: 1,
                        departmentId: 1,
                        projectlength: 1,
                        shortname: 1
                    }
                },
                {
                    $lookup: {
                        from: "MDPEPipe",
                        let: {
                            project_id: "$_id"
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $eq: ["$projectId", "$$project_id"]
                                    }
                                }
                            },
                            {
                                $group: {
                                    _id: "$projectId",
                                    consumed_length: { $sum: { $toDecimal: "$" + commonFunc.mdpePipeWidgetIds.consumedLength } }
                                }
                            }
                        ],
                        as: "coil_data"
                    }
                },
                {
                    $lookup:
                    {
                        from: "departments",
                        let: {
                            departmentId: "$departmentId",


                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $eq: ["$_id", "$$departmentId"]
                                    }
                                }
                            },
                            {
                                $project: {
                                    _id: 0,
                                    name: 1
                                }
                            }
                        ],
                        as: "GA_name"
                    }
                },
                {
                    $unwind: {
                        path: "$coil_data",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $addFields: {
                        consumed_length: {
                            $cond: { if: "$coil_data", then: "$coil_data.consumed_length", else: 0 }
                        }
                    }
                },
                {
                    $project: {
                        name: "$name",
                        projectShortName: "$shortname",
                        gaName: "$GA_name.name",
                        projectlength: {
                            $divide: [
                                {
                                    $toInt: {
                                        $multiply: ["$projectlength", 100]
                                    }
                                },
                                100
                            ]
                        },
                        consumed_length: {
                            $divide: [
                                {
                                    $toInt: {
                                        $divide: ["$consumed_length", 10]
                                    }
                                },
                                100
                            ]
                        },
                        percentage: {
                            $divide: [
                                {
                                    $toInt: {
                                        $multiply: [
                                            {
                                                $divide: [
                                                    "$consumed_length",
                                                    {
                                                        $multiply: ["$projectlength", 1000]
                                                    }
                                                ]
                                            },
                                            10000
                                        ]
                                    }
                                },
                                100
                            ]
                        },
                        "shortname": "$shortname"
                    }
                },
                {
                    $group: {
                        _id: "$gaName",
                        labels: {
                            $push: {
                                $cond: {
                                    if: "$name",
                                    then: "$name",
                                    else: ""
                                }
                            }
                        },
                        shortnames: { $push: "$shortname" },
                        data: { $push: "$percentage" },
                        title: { $push: "$name" }
                    }
                },
                {
                    $addFields: {
                        projNames: {
                            $map: {
                                input: "$title",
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
                        data: 1,
                        labels: 1,
                        shortnames: 1
                    }
                }
            ]).toArray();
            if (result.length) {
                const mergedResult = result[0].labels.map((label, index) => {
                    return { value: result[0].data[index], project: label, name: result[0].shortnames[index] };
                });
                return mergedResult;
            } else {
                return [];
            }
        }
    } catch (err) {
        console.log(err);
        return [];
    }
}

async function getOverallProjectInsights(params, callback) {
    var deptId = params.deptId || 'All';
    var projType = params.projectType || 'All';
    var query1;
    var query2;
    query1 = { isDeleted: false };
    query2 = [
        { $eq: ["$isDeleted", false] },
    ];

    if (projType != "null" && projType != "All" && projType != "") {
        if (projType == "Steel") {
            query2.push({ $eq: ["$equipmentType", ["Steel"]] })
        } else if (projType == "MDPE") {
            query2.push({ $eq: ["$equipmentType", ["MDPE"]] })
        }
    }
    if (deptId != "null" && deptId != "All" && deptId != "") {
        query1._id = ObjectId.createFromHexString(deptId);
        query2.push({ $eq: ["$departmentId", ObjectId.createFromHexString(deptId)] });

    } else {
        query2.push({ $eq: ["$departmentId", "$$depId"] })
    }
    let date = new Date();
    let currentDate = date.setHours(0, 0, 0, 0);
    try {
        const result = await client.db("AGPTRIAL").collection('departments').aggregate(
            [
                {
                    $match: query1
                },
                {
                    $project: {
                        _id: 1,
                        name: 1
                    }
                },
                {
                    $group: { _id: null, depts: { $push: "$$ROOT" } }
                },
                {
                    $unwind: "$depts"
                },
                {
                    $lookup: {
                        from: "Projects",
                        let: { depId: "$depts._id" },
                        pipeline: [
                            {
                                $match:
                                {
                                    $expr:
                                    {
                                        $and: query2
                                    }
                                }
                            },
                            {
                                $project: {
                                    name: 1,
                                    endDate: 1

                                }
                            },
                            {
                                $addFields: {
                                    status: {
                                        $cond: {
                                            if: {
                                                $gte: ["$endDate", new Date(currentDate)]
                                            }, then: "InProgress", else: "Completed"
                                        }
                                    }
                                }
                            },
                            {
                                $facet: {
                                    "TotalCount": [
                                        { $count: 'TotalCount' }
                                    ],
                                    "InProgress": [
                                        { $match: { status: 'InProgress' } },
                                        { $count: 'InProgress' }
                                    ],
                                    "Completed": [
                                        { $match: { status: 'Completed' } },
                                        { $count: 'Completed' }
                                    ],
                                }
                            },
                            {
                                $project: {
                                    Completed: { $cond: { if: { $arrayElemAt: ['$Completed.Completed', 0] }, then: { $arrayElemAt: ['$Completed.Completed', 0] }, else: 0 } },
                                    InProgress: { $cond: { if: { $arrayElemAt: ['$InProgress.InProgress', 0] }, then: { $arrayElemAt: ['$InProgress.InProgress', 0] }, else: 0 } },
                                    TotalCount: { $cond: { if: { $arrayElemAt: ['$TotalCount.TotalCount', 0] }, then: { $arrayElemAt: ['$TotalCount.TotalCount', 0] }, else: 0 } },
                                }
                            },
                            {
                                $addFields: {
                                    "InProgresspercentage": { "$multiply": [{ $cond: [{ $eq: ["$TotalCount", 0] }, 0, { "$divide": ["$InProgress", "$TotalCount"] }] }, 100] },
                                    "CompletePercentage": { "$multiply": [{ $cond: [{ $eq: ["$TotalCount", 0] }, 0, { "$divide": ["$Completed", "$TotalCount"] }] }, 100] }
                                }
                            },
                            {
                                $project: {
                                    "inprogress": round('$InProgresspercentage', 2),
                                    "completed": round('$CompletePercentage', 2),
                                    "totalProjects": "$TotalCount",
                                    "inprogressProjects": "$InProgress",
                                    "completedProjects": "$Completed"
                                }
                            }
                        ],
                        as: "Projects"
                    }
                },
                { $unwind: "$Projects" },
                {
                    $project: {
                        "_id": "$depts._id",
                        "name": "$depts.name",
                        "inprogress": "$Projects.inprogress",
                        "completed": "$Projects.completed",
                        "inprogressProjects": "$Projects.inprogressProjects",
                        "completedProjects": "$Projects.completedProjects",
                        "totalProjects": "$Projects.totalProjects"
                    }
                }
            ]).toArray();

        // const result = await client.db("AGPTRIAL").collection('departments').aggregate(
        //     [
        //         {
        //             $match: query1
        //         },
        //         {
        //             $project: {
        //                 _id: 1,
        //                 name: 1
        //             }
        //         },
        //         {
        //             $group: { _id: null, depts: { $push: "$$ROOT" } }
        //         },
        //         {
        //             $unwind: "$depts"
        //         },
        // {
        //     $lookup: {
        //         from: "Projects",
        //         let: { depId: "$depts._id" },
        //         pipeline: [
        //             {
        //                 $match:
        //                 {
        //                     $expr:
        //                     {
        //                         $and: query2
        //                     }
        //                 }
        //             },
        //             {
        //                 $project: {
        //                     name: 1,
        //                     endDate: 1,
        //                     estimatedEndDate: 1,
        //                     endDateString: { '$dateToString': { format: '%Y-%m-%d', date: '$endDate' } },
        //                     estimatedString: { '$dateToString': { format: '%Y-%m-%d', date: '$estimatedEndDate' } }
        //                 }
        //             },
        //             {
        //                 $addFields: {
        //                     status: {
        //                         $cond: {
        //                             if: {
        //                                 $and: [
        //                                     { $gt: ["$endDate", "$estimatedEndDate"] },
        //                                     { $ne: ["$endDateString", "$estimatedString"] },
        //                                 ]
        //                             }, then: "Delayed", else: "Normal"
        //                         }
        //                     }
        //                 }
        //             },
        //             {
        //                 $facet: {
        //                     "TotalCount": [
        //                         { $count: 'TotalCount' }
        //                     ],
        //                     "Delayed": [
        //                         { $match: { status: 'Delayed' } },
        //                         { $count: 'Delayed' }
        //                     ],
        //                 }
        //             },
        //             {
        //                 $project: {
        //                     Delayed: { $cond: { if: { $arrayElemAt: ['$Delayed.Delayed', 0] }, then: { $arrayElemAt: ['$Delayed.Delayed', 0] }, else: 0 } },
        //                     TotalCount: { $cond: { if: { $arrayElemAt: ['$TotalCount.TotalCount', 0] }, then: { $arrayElemAt: ['$TotalCount.TotalCount', 0] }, else: 0 } },
        //                 }
        //             },
        //             {
        //                 $addFields: {
        //                     "DelayPercentage": { "$multiply": [{ $cond: [{ $eq: ["$TotalCount", 0] }, 0, { "$divide": ["$Delayed", "$TotalCount"] }] }, 100] }
        //                 }
        //             },
        //             {
        //                 $project: {
        //                     "delayPercent": round('$DelayPercentage', 2)
        //                 }
        //             }
        //         ],
        //         as: "Projects"
        //     }
        // },
        //         { $unwind: "$Projects" },
        //         {
        //             $project: {
        //                 "_id": "$depts._id",
        //                 "name": "$depts.name",
        //                 "delay": "$Projects.delayPercent"
        //             }
        //         },
        //         {
        //             $group: {
        //                 _id: null,
        //                 values: { "$push": "$delay" },
        //                 labels: { "$push": "$name" }
        //             },

        //         },
        //         {
        //             $project: {
        //                 _id: null,
        //                 values: 1,
        //                 labels: 1,
        //                 title: {
        //                     $concat: [commonFunc.dashBoardConstants.allBreakSpaces, {
        //                         $reduce: {
        //                             input: "$labels",
        //                             initialValue: commonFunc.dashBoardConstants.allHeader,
        //                             in: {

        //                                 $cond: {
        //                                     if: { "$eq": [{ "$indexOfArray": ["$labels", "$$this"] }, 0] },
        //                                     then: { "$concat": ["$$value", "aa"] },
        //                                     else: { "$concat": ["$$value", "aa"] }
        //                                     // then: { "$concat": ["$$value", "$$this"] },
        //                                     // else: { "$concat": ["$$value", ", ", "$$this"] }
        //                                 }
        //                             }
        //                         }
        //                     }, commonFunc.dashBoardConstants.tagEnd]
        //                 }
        //             }
        //         }
        //     ]).toArray();
        if (result && result.length !== 0) {
            callback({ "data": result, "message": "Data found", "status": 200 });
        } else {
            callback({ "message": "No Data found", "status": 204 });
        }
    } catch (err) {
        return callback({ "data": [], "message": "No Data found", "status": 204 });
    }
}

async function getGADelayedProjects(body, callback) {

    try {
        let projIds = JSON.parse(body.projectIds);
        let projectObjIds = projIds.map(s => ObjectId.createFromHexString(s));
        const result = await client.db("AGPTRIAL").collection("Projects").aggregate([
            {
                $match: {
                    isDeleted: false,
                    _id: { $in: projectObjIds }
                }
            },
            {
                $addFields: {
                    endDate: { $toDate: "$endDate" },  // ✅ Convert to Date
                    estimatedEndDate: { $toDate: "$estimatedEndDate" }  // ✅ Convert to Date
                }
            },
            {
                $addFields: {
                    daysCount: {
                        $divide: [{ $subtract: ["$estimatedEndDate", "$endDate"] }, 86400000] // ✅ Convert milliseconds to days
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    shortname: 1,
                    name: 1,
                    daysCount: {
                        $cond: [
                            { $gt: [{ $round: ["$daysCount", 2] }, 0] },
                            { $round: ["$daysCount", 2] },
                            0
                        ]
                    },
                    name: 1,
                    departmentId: 1
                }
            },
            {
                $lookup: {
                    from: "departments",
                    let: { department_id: "$departmentId" },
                    pipeline: [
                        { $match: { $expr: { $eq: ["$_id", "$$department_id"] } } },
                        { $project: { _id: 0, name: 1 } }
                    ],
                    as: "department_data"
                }
            },
            { $unwind: "$department_data" },
            {
                $group: {
                    _id: null,
                    values: { "$push": "$daysCount" },
                    labels: {
                        $push: {
                            $cond: {
                                if: "$name",
                                then: "$name",
                                else: ""
                            }
                        }
                    },
                    shortName: {
                        $push: {
                            $cond: {
                                if: "$shortname",
                                then: "$shortname",
                                else: ""
                            }
                        }
                    },
                    title: { "$push": "$name" },
                    department_name: { "$addToSet": "$department_data.name" }
                }
            },
            {
                $addFields: {
                    projNames: {
                        $map: {
                            input: "$title",
                            as: "projectNames",
                            in: "$$projectNames"
                        }
                    }
                }
            },
            {
                $project: {
                    values: 1,
                    labels: 1,
                    shortName: 1
                }
            }
        ]).toArray();



        if (result && result.length !== 0) {
            const formattedData = result[0].labels.map((department, index) => ({
                department: department,
                value: result[0].values[index],
                name: result[0].shortName[index]
            }));
            callback({ "data": formattedData, "message": "Data found", "status": 200 });
        } else {
            callback({ "message": "No Data found", "status": 204 });
        }
    } catch (err) {
        console.log(err);
        return callback({ "message": "No Data found", "status": 204,"data": [], });;
    }
}

async function getOverallDelayedProjects(params, callback) {
    let deptId = params.deptId;
    let query1 = { isDeleted: false };
    let query2 = [{ $eq: ["$isDeleted", false] }];

    if (deptId !== "null" && deptId !== "All" && deptId !== "") {
        query1._id = ObjectId.createFromHexString(deptId);
        query2.push({ $eq: ["$departmentId", ObjectId.createFromHexString(deptId)] });
    } else {
        query2.push({ $eq: ["$departmentId", "$$depId"] });
    }

    try {
        const result = await client.db("AGPTRIAL").collection("departments").aggregate([
            { $match: query1 },
            { $project: { _id: 1, name: 1 } },
            { $group: { _id: null, depts: { $push: "$$ROOT" } } },
            { $unwind: "$depts" },
            {
                $lookup: {
                    from: "Projects",
                    let: { depId: "$depts._id" },
                    pipeline: [
                        {
                            $match: { $expr: { $and: query2 } }
                        },
                        {
                            $addFields: {
                                endDate: { $toDate: "$endDate" },  // ✅ Convert to Date
                                estimatedEndDate: { $toDate: "$estimatedEndDate" }  // ✅ Convert to Date
                            }
                        },
                        {
                            $project: {
                                name: 1,
                                endDate: 1,
                                estimatedEndDate: 1,
                                endDateString: { '$dateToString': { format: '%Y-%m-%d', date: '$endDate' } },
                                estimatedString: { '$dateToString': { format: '%Y-%m-%d', date: '$estimatedEndDate' } }
                            }
                        },
                        {
                            $addFields: {
                                status: {
                                    $cond: {
                                        if: {
                                            $and: [
                                                { $gt: ["$endDate", "$estimatedEndDate"] },
                                                { $ne: ["$endDateString", "$estimatedString"] }
                                            ]
                                        },
                                        then: "Delayed",
                                        else: "Normal"
                                    }
                                }
                            }
                        },
                        {
                            $facet: {
                                "TotalCount": [{ $count: 'TotalCount' }],
                                "Delayed": [{ $match: { status: 'Delayed' } }, { $count: 'Delayed' }]
                            }
                        },
                        {
                            $project: {
                                Delayed: { $cond: { if: { $arrayElemAt: ['$Delayed.Delayed', 0] }, then: { $arrayElemAt: ['$Delayed.Delayed', 0] }, else: 0 } },
                                TotalCount: { $cond: { if: { $arrayElemAt: ['$TotalCount.TotalCount', 0] }, then: { $arrayElemAt: ['$TotalCount.TotalCount', 0] }, else: 0 } }
                            }
                        },
                        {
                            $addFields: {
                                "DelayPercentage": { "$multiply": [{ $cond: [{ $eq: ["$TotalCount", 0] }, 0, { "$divide": ["$Delayed", "$TotalCount"] }] }, 100] }
                            }
                        },
                        {
                            $project: {
                                "delayPercent": { $round: ['$DelayPercentage', 2] }  // ✅ Fix `$round` syntax
                            }
                        }
                    ],
                    as: "Projects"
                }
            },
            { $unwind: "$Projects" },
            {
                $project: {
                    "_id": "$depts._id",
                    "name": "$depts.name",
                    "delay": "$Projects.delayPercent"
                }
            },
            {
                $group: {
                    _id: null,
                    values: { "$push": "$delay" },
                    labels: { "$push": "$name" }
                }
            },
            {
                $project: {
                    _id: null,
                    values: 1,
                    labels: 1
                }
            }
        ]).toArray();


        if (result && result.length !== 0) {
            callback({ "data": result, "message": "Data found", "status": 200 });
        } else {
            callback({ "message": "No Data found", "status": 204 });
        }
    } catch (err) {
        console.log(err);
        return callback({ "data": [], "message": "No Data found", "status": 204 });
    }
}




module.exports = {
    getProjectCompletion: getProjectCompletion,
    getOverallProjectInsights: getOverallProjectInsights,
    getGADelayedProjects: getGADelayedProjects,
    getOverallDelayedProjects: getOverallDelayedProjects
}