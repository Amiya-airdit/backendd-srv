const { connectToDB, ObjectId } = require("../Env/envFiles.js");


let projection = { "Asset Id": 1, "Consumed Quantity": 1, "Quantity": 1, }
const mdpeCollections = [
    { Asset: "Elbow", projection: projection, collectionName: "MDPEElbowStores" },
    { Asset: "Reducer", projection: projection, collectionName: "MDPEReducerStores" },
    { Asset: "Tee", projection: projection, collectionName: "MDPETeeStores" },
    {
        Asset: "Service Regulator",
        projection: projection, collectionName: "MDPEServiceRegulatorStores",
    },
    { Asset: "End Cap", projection: projection, collectionName: "MDPEEndCapStores" },
    { Asset: "DRS", projection: projection, collectionName: "MDPEDRSStores" },
    { Asset: "Coupler", projection: projection, collectionName: "MDPECouplerStores" },
    { Asset: "PE Valve", projection: projection, collectionName: "MDPEPEValveStores" },
    {
        Asset: "Transition Fitting",
        projection: projection, collectionName: "MDPETransitionFittingStores",
    },
    {
        Asset: "Commercial Meter",
        projection: projection, collectionName: "MDPECommercialMetersStores",
    },
    { Asset: "Coil", projection: { "Coil Number/Batch Number": 1, "Consumed Length": 1, "Pipe Length": 1 }, collectionName: "MDPECoilStores" },
    { Asset: "MRS", projection: projection, collectionName: "MDPEMRSStores" },
    { Asset: "Saddle", projection: projection, collectionName: "MDPESaddleStores" },
];
const steelCollections = [
    { Asset: "Elbow", collectionName: "SteelElbowStores", projection: projection },
    { Asset: "Reducer", collectionName: "SteelReducerStores", projection: projection },
    { Asset: "Cap", collectionName: "SteelCapStores", projection: projection },
    { Asset: "Tee", collectionName: "SteelTeeStores", projection: projection },
    { Asset: "Valve", collectionName: "SteelValveStores", projection: projection },
    { Asset: "Pipe", collectionName: "SteelPipe", projection: { Status: 1, "Coating No": 1, "Heat No": 1, "Pipe No": 1, } },
    { Asset: "Bend", collectionName: "SteelBendStores", projection: projection },
];


async function projectDownloads(req, callback) {
    try {
        const db = await connectToDB();
        let query = {};

        if (req.query.SELECT.where) {
            const whereClause = req.query.SELECT.where;

            for (let i = 0; i < whereClause.length; i++) {
                if (whereClause[i].ref) {
                    const field = whereClause[i].ref[0];
                    const operator = whereClause[i + 1];
                    const value = whereClause[i + 2].val;

                    if (operator === "=") {
                        query[field] = value;
                    }
                    i += 2;
                }
            }
        }
        const pageSize = parseInt(query.pageSize, 10) || 10;
        const page = parseInt(query.page, 10) >= 1 ? parseInt(query.page, 10) : 1;
        const skip = (page - 1) * pageSize;
        const isFirstPage = page === 1;

        try {
            let resultActivityForms = [];
            let activityComponents;
            let assetComponents;
            let resultAssetComponents = [];
            let resultActivityComponents = [];
            let resultActivityRecords = { data: [], skeleton: [] };
            let resultAssetRecords = { data: [], skeleton: [] };
            let storeResults = [];
            let globalSettings = null;
            if (query.equipmentType === "Steel") {
                activityComponents = await db
                    .collection("Activityforms")
                    .find({ objectType: query.equipmentType, isVisible: true }).sort({ Position: 1 })
                    .toArray();

                const activityComponentPromises = activityComponents.map(
                    async (mapItem) => {
                        let assetName = mapItem.name;
                        return { assetName, formDetails: mapItem };
                    }
                );

                resultActivityComponents = await Promise.all(activityComponentPromises);
            }

            assetComponents = await db
                .collection("AssetsForm")
                .find({ objectType: query.equipmentType, isVisible: true }).sort({ Position: 1 })
                .toArray();


            const assetComponentPromises = assetComponents.map(
                async (assetForm) => {
                    return {
                        assetName: assetForm.name,
                        formDetails: assetForm
                    };
                }
            );

            resultAssetComponents = await Promise.all(assetComponentPromises);






            const projectTable = await db
                .collection("Projects")
                .findOne(
                    { name: decodeURIComponent(decodeURIComponent(query.projectName)), isDeleted: false },
                    { projection: { equipmentType: 1 } }
                );

            if (projectTable && projectTable.equipmentType) {
                const equipmentType = projectTable.equipmentType.toString();
                const collections =
                    equipmentType === "Steel" ? steelCollections : mdpeCollections;

                // Parallel aggregation for every asset type
                console.log(new Date().toLocaleString() + ": Starting aggregation for " + collections.length + " collections");

                storeResults = await Promise.all(
                    collections.map(async ({ Asset, collectionName }) => {
                        const [facet] = await db.collection(collectionName)
                            .aggregate(buildPipeline(collectionName, decodeURIComponent(query.projectName)),
                                { allowDiskUse: true })
                            .toArray();

                        return {
                            assetType: Asset,
                            // Merge stats object (always index 0) + rename keys to match UI
                            ...facet.stats[0],
                            data: facet.data
                        };
                    })
                );
                console.log(new Date().toLocaleString() + ": Aggregation complete");


                // storeResults = await Promise.all(storePromises);

            }

            const getDynamicDropdownData = async (formId, assetName, tablename) => {
                let dynamicDropdownData = [];
                if (formId === "4e59db520000000000000000") {//start point optional
                    dynamicDropdownData = await db.collection("SteelPipe")
                        .find({
                            $or: [
                                { upstreamWeld: { $exists: false } }, // Field does not exist
                                { upstreamWeld: null },
                            ],
                            // submittedBy: { $in: [query.UserName, query.name] },
                            isDeleted: false,
                            Status: "Consumed",
                            projectName: decodeURIComponent(query.projectName),
                        })
                        .toArray();
                }
                else if (formId === "4e5a82530000000000000000") {//end point optional
                    dynamicDropdownData = await db.collection("SteelPipe")
                        .find({
                            $or: [
                                { downstreamWeld: { $exists: false } }, // Field does not exist
                                { downstreamWeld: null }, // Field is null
                            ],
                            // submittedBy: { $in: [query.UserName, query.name] },
                            isDeleted: false,
                            projectName: decodeURIComponent(query.projectName),
                            Status: "Consumed",
                        })
                        .toArray();
                }
                else if (tablename === "ActivityWelderPerformanceQualification") {
                    // hotpass, rootpass, fillerpass

                    dynamicDropdownData = await db.collection(tablename)
                        .find({ projectName: decodeURIComponent(query.projectName), isDeleted: false, status: "Active" })
                        .toArray();

                }
                else if (formId === "88ec26d70000000000000000") {
                    // steelwelding
                    const assets = [
                        "Elbow",
                        "Cap",
                        "Tee",
                        "Reducer",
                        "Bend",
                        "Valve",
                        "Pipe",
                    ];
                    const fields = ["upstream", "downstream"];

                    for (const asset of assets) {
                        const collectionName = "Steel" + asset;
                        for (const field of fields) {
                            let queryConditions = {
                                projectName: decodeURIComponent(query.projectName),
                                isDeleted: false,
                            };
                            if (field === "upstream") {
                                queryConditions.$or = [
                                    { downstreamWeld: { $exists: false } },
                                    { downstreamWeld: null },
                                ];
                            } else if (field === "downstream") {
                                queryConditions.$or = [
                                    { upstreamWeld: { $exists: false } },
                                    { upstreamWeld: null },
                                ];
                            }

                            if (asset === "Pipe") {
                                queryConditions.Status = "Consumed";
                            }
                            try {
                                const data = await db.collection(collectionName)
                                    .find({ ...queryConditions })
                                    .toArray();
                                dynamicDropdownData.push({
                                    assetName: asset,
                                    field,
                                    data,
                                    tableName: collectionName,
                                });
                            } catch (error) {
                                console.error(
                                    `Error querying collection ${collectionName}:`,
                                    error
                                );
                            }
                        }
                    }
                    return {
                        assetDetails: dynamicDropdownData,
                    };
                }
                else if (tablename === "SteelPipe") {
                    dynamicDropdownData = await db.collection(tablename)
                        .find({
                            projectName: decodeURIComponent(query.projectName),
                            isDeleted: false,
                            Status: "Issued",
                        })
                        .toArray();
                }
                else if (tablename === "SteelWelding") {
                    if (formId === "893c789a0000000000000000") {
                        // Radiography
                        dynamicDropdownData = await db
                            .collection("SteelWelding")
                            .find({
                                projectName: decodeURIComponent(query.projectName),
                                $and: [
                                    {
                                        $or: [
                                            { Next_Step: "RT remarks" },
                                            { Next_Step: "Under RT Review" }
                                        ]
                                    },
                                    {
                                        $or: [
                                            { Radiography2: { $exists: false } },
                                            { Radiography2: null }
                                        ]
                                    }
                                ],
                                isDeleted: false,
                                $or: [
                                    { Radiography2: { $exists: false } },
                                    { Radiography2: null },
                                ],
                                // submittedBy: { $in: [query.UserName, query.name] },
                                Status: "",
                            })
                            .toArray();
                    } else if (formId === "899a62220000000000000000") {
                        // Ultrasonic
                        dynamicDropdownData = await db
                            .collection("SteelWelding")
                            .find({
                                projectName: decodeURIComponent(query.projectName),
                                Next_Step: "Waiting for UT",
                                isDeleted: false,
                                $or: [{ Ultrasonic: { $exists: false } }, { Ultrasonic: null }],
                                // submittedBy: { $in: [query.UserName, query.name] },
                                Status: "",
                            })
                            .toArray();
                    } else if (formId === "3804db720000000000000000") {
                        // Welding Repair
                        dynamicDropdownData = await db
                            .collection("SteelWelding")
                            .find({
                                projectName: decodeURIComponent(query.projectName),
                                Status: "Need Repair",
                                isDeleted: false,
                                // submittedBy: { $in: [query.UserName, query.name] }
                            })
                            .toArray();
                    } else if (formId === "b04f302e0000000000000000") {
                        // NDT-MPT
                        dynamicDropdownData = await db
                            .collection("SteelWelding")
                            .find({
                                projectName: decodeURIComponent(query.projectName),
                                Next_Step: "Waiting for MPT",
                                $or: [{ MPT: { $exists: false } }, { MPT: null }],
                                isDeleted: false,
                                // submittedBy: { $in: [query.UserName, query.name] }
                            })
                            .toArray();
                    } else if (formId === "852e7ec10000000000000000") {
                        // Coating
                        dynamicDropdownData = await db
                            .collection("SteelWelding")
                            .find({
                                projectName: decodeURIComponent(query.projectName),
                                Status: "",
                                isDeleted: false,
                                // submittedBy: { $in: [query.UserName, query.name] },
                                $or: [{ Coating: { $exists: false } }, { Coating: null }],
                            })
                            .toArray();
                    } else if (formId === "853338ae0000000000000000") {
                        // Trenching
                        dynamicDropdownData = await db
                            .collection("SteelWelding")
                            .find({
                                projectName: decodeURIComponent(query.projectName),
                                Coating: { $exists: true, $ne: null },
                                $and: [
                                    {
                                        $or: [
                                            { trenching: { $exists: false } },
                                            { trenching: null },
                                        ],
                                    },
                                    {
                                        $or: [
                                            { crossings: { $exists: false } },
                                            { crossings: null },
                                        ],
                                    },
                                ],
                                isDeleted: false,
                                // submittedBy: { $in: [query.UserName, query.name] }
                            })
                            .toArray();
                    } else if (formId === "853f4ad80000000000000000") {
                        // Lowering
                        dynamicDropdownData = await db
                            .collection("SteelWelding")
                            .find({
                                projectName: decodeURIComponent(query.projectName),
                                Coating: { $exists: true, $ne: null },
                                $and: [
                                    {
                                        $or: [
                                            { lowering: { $exists: false } },
                                            { lowering: null },
                                        ],
                                    },
                                    {
                                        $and: [
                                            { trenching: { $exists: true } },
                                            { trenching: { $ne: null } },
                                        ],
                                    },
                                    {
                                        $or: [
                                            { crossings: { $exists: false } },
                                            { crossings: null },
                                        ],
                                    },
                                ],
                                isDeleted: false,
                                // submittedBy: { $in: [query.UserName, query.name] },
                            })
                            .toArray();
                    } else if (formId === "88c7918c0000000000000000") {
                        // Backfilling
                        dynamicDropdownData = await db
                            .collection("SteelWelding")
                            .find({
                                projectName: decodeURIComponent(query.projectName),
                                Coating: { $exists: true, $ne: null },
                                $and: [
                                    { lowering: { $exists: true } },
                                    { lowering: { $ne: null } },
                                    {
                                        $or: [
                                            { backfilling: { $exists: false } },
                                            { backfilling: null },
                                        ],
                                    },
                                ],
                                isDeleted: false,
                                // submittedBy: { $in: [query.UserName, query.name] }
                            })
                            .toArray();
                    } else if (formId === "89d00ef50000000000000000") {
                        // Hydrotest
                        dynamicDropdownData = await db
                            .collection("SteelWelding")
                            .find({
                                projectName: decodeURIComponent(query.projectName),
                                Coating: { $exists: true, $ne: null },
                                $and: [
                                    {
                                        $or: [
                                            {
                                                $and: [
                                                    { backfilling: { $exists: true } },
                                                    { backfilling: { $ne: null } },
                                                ],
                                            },
                                            {
                                                $and: [
                                                    { crossings: { $exists: true } },
                                                    { crossings: { $ne: null } },
                                                ],
                                            },
                                        ],
                                    },
                                    { $or: [{ hydrotest: { $exists: false } }, { hydrotest: null }], }
                                ],
                                isDeleted: false,
                                // submittedBy: { $in: [query.UserName, query.name] }
                            })
                            .toArray();
                    } else if (formId === "89d201050000000000000000") {
                        // Crossings
                        dynamicDropdownData = await db
                            .collection("SteelWelding")
                            .find({
                                projectName: decodeURIComponent(query.projectName),
                                Coating: { $exists: true, $ne: null },
                                $and: [
                                    {
                                        $or: [
                                            { crossings: { $exists: false } },
                                            { crossings: null },
                                        ],
                                    },
                                    {
                                        $or: [
                                            { lowering: { $exists: false } },
                                            { lowering: null },
                                        ],
                                    },
                                ],
                                isDeleted: false,
                                // submittedBy: { $in: [query.UserName, query.name] }
                            })
                            .toArray();
                    }
                }
                else if (tablename === "ActivityWeldingProcedureSpecification") {
                    dynamicDropdownData = await db.collection(tablename)
                        .find({ projectName: decodeURIComponent(query.projectName), isDeleted: false })
                        .toArray();
                }
                else {
                    dynamicDropdownData = await db.collection(tablename)
                        .find({
                            projectName: decodeURIComponent(query.projectName),
                            isDeleted: false,
                        })
                        .toArray();
                }

                return dynamicDropdownData;
            };

            let skeletonData = null;

            const keyOf = (tableName, assetName) => `${tableName}::${assetName}`;

            let activityFormIds = [];
            if (query.equipmentType === "Steel") {
                activityFormIds = activityComponents.map(d => d._id);
            }
            const assetFormIds = assetComponents.map(d => d._id);
            const allFormIds = [...new Set([...activityFormIds, ...assetFormIds])];

            const fieldDocs = await db.collection('FieldDetails')
                .find({ formId: { $in: allFormIds } })
                .toArray();

            const fieldsByFormId = fieldDocs.reduce((acc, doc) => {
                const k = doc.formId.toString();
                (acc[k] ||= []).push(doc);
                return acc;
            }, Object.create(null));

            const dropdownRequests = new Map();

            function collectDropdowns(skeletonArr, assetName) {
                skeletonArr.forEach(item => {
                    if (item.type === 'dynamicdropdown') {
                        const key = keyOf(item.tablename, assetName);
                        if (!dropdownRequests.has(key)) {
                            dropdownRequests.set(key, {
                                formId: item.formId?.toString(),
                                assetName,
                                tableName: item.tablename,
                                label: item.label                           // keep label here
                            });
                        }
                    }
                });
            }

            // prime the map
            Object.entries(fieldsByFormId).forEach(([formId, skeleton]) => {
                const anyActivity = activityComponents?.find(a => a._id.toString() === formId);
                const anyAsset = assetComponents.find(a => a._id.toString() === formId);
                const ownerName = anyActivity?.name || anyAsset?.name || 'Unknown';
                collectDropdowns(skeleton, ownerName);
            });

            const dropdownResults = await Promise.all(
                [...dropdownRequests.values()].map(async ({ formId, assetName, tableName }) => {
                    const data = await getDynamicDropdownData(formId, assetName, tableName);
                    return [keyOf(tableName, assetName), data];
                })
            );

            // turn into a lookup hash
            const dropdownByKey = Object.fromEntries(dropdownResults);

            const buildRecord = (doc) => {
                const formIdStr = doc._id.toString();
                const skeleton = fieldsByFormId[formIdStr] || [];

                // attach dropdown data if any ----------------------------------------
                const dynamicDropdownItems = skeleton.filter(f => f.type === 'dynamicdropdown');
                let dynamicDropdownData = [];

                if (dynamicDropdownItems.length) {
                    dynamicDropdownData = dynamicDropdownItems.map(dd => {
                        const key = keyOf(dd.tablename, doc.name);
                        const raw = dropdownByKey[key] || [];
                        const dataKey = doc.name === 'Welding' ? 'WeldingDropdownData' : 'dropdownData';
                        return { tableName: dd.tablename, label: dd.label, [dataKey]: raw };
                    });
                }

                return {
                    assetName: doc.name,
                    formId: formIdStr,
                    skeleton: JSON.stringify(skeleton),                       // keep raw array; stringify only in res.json()
                    ...(dynamicDropdownData.length && { dynamicDropdownData })
                };
            };

            // 7️⃣  Create the two result arrays ------------------------------------
            let activitySkeleton = [];

            let allForms = [];
            const assetSkeleton = assetComponents.map(buildRecord);
            if (query.equipmentType === "Steel") {
                activitySkeleton = activityComponents.map(buildRecord) || [];
                allForms = [...assetComponents, ...activityComponents]
                skeletonData = { activitySkeleton, assetSkeleton };
            } else {
                skeletonData = { assetSkeleton };
                allForms = [...assetComponents];
            }

            /* --------------------------------------------------------------------
             *  average speed-up seen in prod: ~3-6× for 50+ forms
             * -------------------------------------------------------------------- */
            console.log(
                new Date().toLocaleString(),
                `: built ${activitySkeleton.length + assetSkeleton.length} skeletons`,
                `(${fieldDocs.length} FieldDetails, ${dropdownRequests.size} dropdowns, 1 + ${dropdownRequests.size} DB trips)`
            );

            console.log(new Date().toLocaleString() + ": skeletons fetched");
            const formIds = allForms.map((form) => new ObjectId(form._id.toString()));
            const documents = await db
                .collection("redFlagRules")
                .find({
                    formId: { $in: formIds },
                    isDeleted: false,
                })
                .sort({ createdDateTime: -1 })
                .toArray();

            // Format each redFlagRules document
            const formattedDocuments = await Promise.all(
                documents.map(async (doc) => {
                    const matchingForm = allForms.find((f) => f._id.equals(doc.formId));
                    const widget = await db.collection("FieldDetails")
                        .findOne({ id: doc.widgetId });

                    return {
                        ...doc,
                        formName: matchingForm ? matchingForm.name : String(doc.formId),
                        widgetName: widget ? widget.label : doc.widgetId,
                    };
                })
            );


            formattedDocuments["$count"] = formattedDocuments.length;

            const aggregatedData = {
                activityComponents: isFirstPage ? resultActivityComponents : [],
                assetComponents: isFirstPage ? resultAssetComponents : [],
                stores: storeResults || [],
                redFlagRules: isFirstPage ? formattedDocuments : []
            };


            // ===========================
            // Final Response with Conditional Data
            // ===========================
            // return {
            //     data: aggregatedData,
            //     stringifiedSkeletonData: skeletonData, // Only included on first page
            //     hasMore: xyz,
            // };
            return callback({
                status: 200, message: "Successfully fetched the Details", data: {
                    data: aggregatedData,
                    stringifiedSkeletonData: skeletonData,
                }
            });
        } catch (error) {
            console.error("Error fetching aggregated data:", error);
            callback({ status: 500, message: "Failed to get the Details" });
        }
    } catch (err) {
        console.error("Error in projectDownloads:", err);
        callback({ status: 500, message: "Failed to get the Details" });
    }
}

function buildPipeline(collectionName, projectName) {
    // 1️⃣  Coil (MDPECoilStores)  ────────────────────────────────────────
    if (collectionName === 'MDPECoilStores') {
        return [
            { $match: { projectName, isDeleted: false } },

            // per-row remaining length
            {
                $addFields: {
                    remainingLength: { $subtract: ['$Pipe Length', '$Consumed Length'] }
                }
            },

            // split into list & stats
            {
                $facet: {
                    data: [
                        {
                            $project: {
                                _id: 1,
                                "Coil Number": "$Coil Number/Batch Number",
                                "Total Length (m)": { $toDouble: "$Pipe Length" },
                                "Total Consumed Length (m)": { $toDouble: "$Consumed Length" },
                                "Remaining Length (m)": {
                                    $round: [
                                        {
                                            $subtract: [
                                                { $toDouble: "$Pipe Length" },
                                                { $toDouble: "$Consumed Length" }
                                            ]
                                        },
                                        2
                                    ]
                                }
                            }
                        }
                    ],
                    stats: [
                        {
                            $group: {
                                _id: null,
                                total: { $sum: 1 },
                                totalLength: { $sum: { $toDouble: "$Pipe Length" } },
                                totalConsumedLength: { $sum: { $toDouble: "$Consumed Length" } }
                            }
                        },
                        {
                            $project: {
                                _id: 0,
                                total: 1,
                                totalLength: { $round: ["$totalLength", 2] },
                                totalConsumedLength: { $round: ["$totalConsumedLength", 2] },
                                remainingPipeLength: {
                                    $round: [
                                        { $subtract: ["$totalLength", "$totalConsumedLength"] },
                                        2
                                    ]
                                }
                            }
                        }
                    ]
                }
            }

        ];
    }

    // 2️⃣  Pipe (SteelPipe)  ────────────────────────────────────────────
    if (collectionName === 'SteelPipe') {
        return [
            { $match: { projectName, isDeleted: false } },

            {
                $facet: {
                    // rows: keep columns exactly as UI expects
                    data: [
                        {
                            $project: {
                                _id: 1,
                                "Pipe Number": "$Pipe No",
                                "Heat Number": "$Heat No",
                                "Coating Number": "$Coating No",
                                "Status": 1,
                                "Length": 1
                            }
                        }
                    ],
                    // stats only – no per-row remaining
                    stats: [
                        {
                            $group: {
                                _id: null,
                                total: { $sum: 1 },
                                totalLength: {
                                    $sum: { $toDouble: "$Length (m)" } // cast to number for safety
                                },
                                totalConsumedLength: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ["$Status", "Consumed"] },
                                            { $toDouble: "$Length (m)" },
                                            0
                                        ]
                                    }
                                }
                            }
                        },
                        {
                            $addFields: {
                                remainingPipeLength: {
                                    $round: [
                                        { $subtract: ["$totalLength", "$totalConsumedLength"] },
                                        2
                                    ]
                                },
                                totalLength: { $round: ["$totalLength", 2] },
                                totalConsumedLength: { $round: ["$totalConsumedLength", 2] }
                            }
                        },
                        {
                            $project: {
                                _id: 0,
                                total: 1,
                                totalLength: 1,
                                totalConsumedLength: 1,
                                remainingPipeLength: 1
                            }
                        }
                    ]
                }
            }
        ];
    }

    // 3️⃣  Default asset (Elbow, Cap, …)  ───────────────────────────────
    return [
        { $match: { projectName, isDeleted: false } },

        // add per-row remaining quantity
        {
            $addFields: {
                remainingQuantity: { $subtract: ['$Quantity', '$Consumed Quantity'] }
            }
        },

        {
            $facet: {
                data: [
                    {
                        $project: {
                            _id: 1,
                            "Asset Id": "$Asset Id",
                            Quantity: "$Quantity",
                            "Consumed Quantity": "$Consumed Quantity",
                            "Remaining Quantity": "$remainingQuantity"
                        }
                    }
                ],
                stats: [
                    {
                        $group: {
                            _id: null,
                            total: { $sum: 1 },
                            totalQuantity: { $sum: "$Quantity" },
                            consumedQuantity: { $sum: "$Consumed Quantity" }
                        }
                    },
                    {
                        $project: {
                            _id: 0,
                            total: 1,
                            totalQuantity: 1,
                            consumedQuantity: 1,
                            remainingQuantity: { $subtract: ["$totalQuantity", "$consumedQuantity"] }
                        }
                    }
                ]
            }
        }
    ];
}


module.exports = {
    projectDownloads
};