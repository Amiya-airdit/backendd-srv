
var commonFun = require('./form');
const async = require('async');
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
var ObjectID = require('bson-objectid')
var commonFunction = require('../commonFunction/commonPdfFunction');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });



var welds = require('../Mongoose/welds');
var steelElbow = require('../Mongoose/steelelbow');
var steelcap = require('../Mongoose/steelcap');
var steelcoupler = require('../Mongoose/steelcoupler');
var steeltee = require('../Mongoose/steeltee');
var steelCNGStation = require('../Mongoose/steelcngstation');
var steelcityGasStation = require('../Mongoose/steelcitygasstation');
var steelReducer = require('../Mongoose/steelreducer');
var steelRegulatorStation = require('../Mongoose/steelregulatorstation');
var upstream = require('../Mongoose/upstream');
var downstream = require('../Mongoose/downstream');
var bend = require('../Mongoose/bend');
var cpTestStation = require('../Mongoose/cpteststation');
var cpAnodeStation = require('../Mongoose/cpanodestation');
// var steelPipes = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-steelPipes/models/steelPipes');
var valve = require('../Mongoose/valve');
var PipeMDPE = require('../Mongoose/mdpepipe');
var ElbowMDPE = require('../Mongoose/mdpeelbow');
var ReducerMDPE = require('../Mongoose/mdpereducer');
var CouplerMDPE = require('../Mongoose/mdpecoupler');
var TeeMDPE = require('../Mongoose/mdpetee');
var SaddleMDPE = require('../Mongoose/mdpesaddle');
var EndCap = require('../Mongoose/endcapmdpe');
var TransitionFittingMDPE = require('../Mongoose/transitionfittingmdpe');
var PEValveMDPE = require('../Mongoose/pevalvemdpe');
var ServiceRegulatorMDPE = require('../Mongoose/serviceregulatormdpe');
var MRSMDPE = require('../Mongoose/mrsmdpe');
var DRSMDPE = require('../Mongoose/drsmdpe');
var MarkerMDPE = require('../Mongoose/markermdpe');
var CommercialMetersMDPE = require('../Mongoose/commericalmetersmdpe')
var DailyCommentsMDPE = require('../Mongoose/dailyCommentsmdpe');
var Drafting = require('../Mongoose/drafting');
// var CommercialMetersMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpecommercialmeter');
// var CouplerMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpecouplerstore');
// var DrsMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpedrsStore');
// var ElbowMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpeelbowstore');
// var EndcapStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpeendstore');
// var MarkerMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpemarkerstore');
// var MrsMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpemrsStore');
// var PEValveMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpepevalvestore');
// var PipeMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpepipestore');
// var ReducerMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpereducerstore');
// var SaddlepMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpesaddlestore');
// var ServiceRegulatorMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpeserviceregulatorstore');
// var TeeMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpeteestore');
// var TransitionFittingMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpetransitionfittingstore');
// var BendSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelbendstore');
// var ElbowSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelelbowstore');
// var EndCapSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelendcapstore');
// var ReducerSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelreducerstore');
// var TeeSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelteestore');
// var ValveSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelvalvestore');


async function fetchReportsData(data, form, callback) {
    try {
        await client.connect();
        const db = client.db("AGPTRIAL");
        const record = await client.db("AGPTRIAL").collection('AssetsForm').find({ _id: ObjectId.createFromHexString(data.formid) }).toArray();
        var collectionName;
        if (record.length === 0 || !record.length) {
            let ActRecord = await client.db("AGPTRIAL").collection('Activityforms').find({ _id: ObjectId.createFromHexString(data.formid) }).toArray();
            collectionName = "Activity" + ActRecord[0].name.replace(/[^a-zA-Z0-9]/g, '')
        } else {
            var equip=record[0].objectType || record.objectType || "Steel";
            collectionName = equip + record[0].name.replace(/[^a-zA-Z0-9]/g, '')
        }


        const collection = db.collection(collectionName);
        let query = {};
        if (data.fromdate && data.todate) {
            let fromdate = new Date(parseInt(data.fromdate));
            let todate = new Date(parseInt(data.todate));
            fromdate = new Date(fromdate.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
            todate = new Date(todate.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
            query = {
                projectId: ObjectId.createFromHexString(data.projectId),
                submittedTime: { "$gte": fromdate.toISOString(), "$lte": todate.toISOString() }
            };
        } else {
            query = {
                projectId: ObjectId.createFromHexString(data.projectId),
                lastUpdatedDate: { "$lte": new Date().toISOString() }
            };
        }
        
        const records = await collection.find(query).toArray();
        if (records.length === 0) {
            callback({ message: "No records found", status: 204 });
        } else {
            callback(records);
        }
    } catch (err) {
        callback(err);
    }
}


async function fetchWeldingData(data, callback) {
    let query = {
        projectId: ObjectId.createFromHexString(data.projectId),
        isDeleted: false
    };

    let weldProjection = {
        _id: 0,
        [commonFun.weldWidgetIds.weldJointNumber]: 1,
        [commonFun.weldWidgetIds.inspectionPerformed]: 1,
        [commonFun.weldWidgetIds.welderId]: 1,
        [commonFun.weldWidgetIds.rootPass]: 1,
        [commonFun.weldWidgetIds.hotPass]: 1,
        [commonFun.weldWidgetIds.capPass]: 1,
        [commonFun.weldWidgetIds.fillerPass]: 1,
        [commonFun.weldWidgetIds.remarks]: 1,
        [commonFun.weldWidgetIds.wpsNo]: 1,
        [commonFun.weldWidgetIds.upstreamFormId]: 1,
        [commonFun.weldWidgetIds.downstreamFormId]: 1,
        [commonFun.weldWidgetIds.upstreamPipeNo]: 1,
        [commonFun.weldWidgetIds.downstreamPipeNo]: 1
    };

    if (data.fromdate && data.todate) {
        let fromdate = new Date(parseInt(data.fromdate)).toISOString();
        let todate = new Date(parseInt(data.todate)).toISOString();
        query.submittedTime = { $gte: fromdate, $lte: todate };
    }

    try {
        const db = client.db("AGPTRIAL");
        const Welds = db.collection('SteelWelding');
        let weldsData = await Welds.find(query).project(weldProjection).toArray();

        if (weldsData.length === 0) {
            callback({ message: "No records found", status: 204 });
            return;
        }

        let upstreamAssets = weldsData.map(x => x[commonFun.weldWidgetIds.upstreamPipeNo]);
        let downstreamAssets = weldsData.map(x => x[commonFun.weldWidgetIds.downstreamPipeNo]);
        let allAssets = upstreamAssets.concat(downstreamAssets);
        let uniqueAssets = allAssets.filter(uniqueArrayElements);

        fetchWeldedAssetsForWeldingReport(uniqueAssets, data, function (weldedAssets) {
            weldSequence(weldsData, weldedAssets, function (weldsInSequence) {
                prepareMainlineWeldingData(weldsInSequence, weldedAssets, function (mainlineWeldingData) {
                    callback(mainlineWeldingData);
                })
            })
        })
    } catch (err) {
        console.error('Error fetching welding data:', err);
        callback(commonFun.errorCallback);
    }
}
function uniqueArrayElements(value, index, self) {
    return self.indexOf(value)==index;
}

async function weldSequence(weldsData, assetsData, callback) {
    let pipes = assetsData.pipes;
    let elbows = assetsData.elbows;
    let caps = assetsData.caps;
    let tees = assetsData.tees;
    let reducers = assetsData.reducers;
    let bends = assetsData.bends;
    let valves = assetsData.valves;
    let weldsInSequence = [];

    try {
        while (weldsData.length) {
            let initialWeldObj = weldsData[0];
            let currentWelbObj = initialWeldObj;
            weldsInSequence.push(currentWelbObj);
            weldsData.splice(0, 1);
            let initialWeldIndex = weldsInSequence.length - 1;
            let continueDownstreamTracing = true;
            let continueUpstreamTracing = true;

            while (continueDownstreamTracing) {
                let downstreamAssetData;
                switch (currentWelbObj[commonFun.weldWidgetIds.downstreamFormId]) {
                    case commonFun.forms.Pipe.formId: {
                        let index = pipes.findIndex(x => x[commonFun.pipeWidgetIds.upstreamWeld] == currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        downstreamAssetData = pipes[index];
                        break;
                    }
                    case commonFun.forms.Elbow.formId: {
                        let index = elbows.findIndex(x => x[commonFun.pipeWidgetIds.upstreamWeld] == currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        downstreamAssetData = elbows[index];
                        break;
                    }
                    case commonFun.forms.Cap.formId: {
                        let index = caps.findIndex(x => x[commonFun.pipeWidgetIds.upstreamWeld] == currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        downstreamAssetData = caps[index];
                        break;
                    }
                    case commonFun.forms.Tee.formId: {
                        let index = tees.findIndex(x => x[commonFun.pipeWidgetIds.upstreamWeld] == currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        downstreamAssetData = tees[index];
                        break;
                    }
                    case commonFun.forms.Reducer.formId: {
                        let index = reducers.findIndex(x => x[commonFun.pipeWidgetIds.upstreamWeld] == currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        downstreamAssetData = reducers[index];
                        break;
                    }
                    case commonFun.forms.Bend.formId: {
                        let index = bends.findIndex(x => x[commonFun.pipeWidgetIds.upstreamWeld] == currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        downstreamAssetData = bends[index];
                        break;
                    }
                    case commonFun.forms.valve.formId: {
                        let index = valves.findIndex(x => x[commonFun.pipeWidgetIds.upstreamWeld] == currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        downstreamAssetData = valves[index];
                        break;
                    }
                    default: {
                        let index = pipes.findIndex(x => x[commonFun.pipeWidgetIds.upstreamWeld] == currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        downstreamAssetData = pipes[index];
                        break;
                    }
                }
                if (downstreamAssetData) {
                    let nextWeldIndex = weldsData.findIndex(x => x[commonFun.weldWidgetIds.weldJointNumber] == downstreamAssetData[commonFun.pipeWidgetIds.downstreamWeld]);
                    if (nextWeldIndex > -1) {
                        currentWelbObj = weldsData[nextWeldIndex];
                        weldsInSequence.push(currentWelbObj);
                        weldsData.splice(nextWeldIndex, 1);
                    } else {
                        continueDownstreamTracing = false;
                    }
                } else {
                    continueDownstreamTracing = false;
                }
            }

            currentWelbObj = initialWeldObj;

            while (continueUpstreamTracing) {
                let upstreamAssetData;
                switch (currentWelbObj[commonFun.weldWidgetIds.upstreamFormId]) {
                    case commonFun.forms.Pipe.formId: {
                        let index = pipes.findIndex(x => x[commonFun.pipeWidgetIds.downstreamWeld] == currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        upstreamAssetData = pipes[index];
                        break;
                    }
                    case commonFun.forms.Elbow.formId: {
                        let index = elbows.findIndex(x => x[commonFun.pipeWidgetIds.downstreamWeld] == currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        upstreamAssetData = elbows[index];
                        break;
                    }
                    case commonFun.forms.Cap.formId: {
                        let index = caps.findIndex(x => x[commonFun.pipeWidgetIds.downstreamWeld] == currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        upstreamAssetData = caps[index];
                        break;
                    }
                    case commonFun.forms.Tee.formId: {
                        let index = tees.findIndex(x => x[commonFun.pipeWidgetIds.downstreamWeld] == currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        upstreamAssetData = tees[index];
                        break;
                    }
                    case commonFun.forms.Reducer.formId: {
                        let index = reducers.findIndex(x => x[commonFun.pipeWidgetIds.downstreamWeld] == currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        upstreamAssetData = reducers[index];
                        break;
                    }
                    case commonFun.forms.Bend.formId: {
                        let index = bends.findIndex(x => x[commonFun.pipeWidgetIds.downstreamWeld] == currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        upstreamAssetData = bends[index];
                        break;
                    }
                    case commonFun.forms.valve.formId: {
                        let index = valves.findIndex(x => x[commonFun.pipeWidgetIds.downstreamWeld] == currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        upstreamAssetData = valves[index];
                        break;
                    }
                    default: {
                        let index = pipes.findIndex(x => x[commonFun.pipeWidgetIds.downstreamWeld] == currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        upstreamAssetData = pipes[index];
                        break;
                    }
                }
                if (upstreamAssetData) {
                    let nextWeldIndex = weldsData.findIndex(x => x[commonFun.weldWidgetIds.weldJointNumber] == upstreamAssetData[commonFun.pipeWidgetIds.upstreamWeld]);
                    if (nextWeldIndex > -1) {
                        currentWelbObj = weldsData[nextWeldIndex];
                        weldsInSequence.splice(initialWeldIndex, 0, currentWelbObj);
                        weldsData.splice(nextWeldIndex, 1);
                    } else {
                        continueUpstreamTracing = false;
                    }
                } else {
                    continueUpstreamTracing = false;
                }
            }

            await new Promise(resolve => setTimeout(resolve, 100));
        }
        callback(weldsInSequence);
    } catch (err) {
        console.error('Error processing weld sequence:', err);
        callback([]);
    }
}
async function prepareMainlineWeldingData(weldsData, assetsData, callback) {
    let mainlineWeldingData = [];
    let pipes = assetsData.pipes;
    let elbows = assetsData.elbows;
    let caps = assetsData.caps;
    let tees = assetsData.tees;
    let reducers = assetsData.reducers;
    let bends = assetsData.bends;
    let valves = assetsData.valves;

    try {
        for (const weld of weldsData) {
            let upstreamAssetData;
            let downstreamAssetData;

            switch (weld[commonFun.weldWidgetIds.upstreamFormId]) {
                case commonFun.forms.Pipe.formId:
                    upstreamAssetData = pipes.find(x => x[commonFun.pipeWidgetIds.pipeNo] == weld[commonFun.weldWidgetIds.upstreamPipeNo]);
                    break;
                case commonFun.forms.Elbow.formId:
                    upstreamAssetData = elbows.find(x => x["Unique Id"] == weld[commonFun.weldWidgetIds.upstreamPipeNo]);
                    break;
                case commonFun.forms.Cap.formId:
                    upstreamAssetData = caps.find(x => x["Unique Id"] == weld[commonFun.weldWidgetIds.upstreamPipeNo]);
                    break;
                case commonFun.forms.Tee.formId:
                    upstreamAssetData = tees.find(x => x["Unique Id"] == weld[commonFun.weldWidgetIds.upstreamPipeNo]);
                    break;
                case commonFun.forms.Reducer.formId:
                    upstreamAssetData = reducers.find(x => x["Unique Id"] == weld[commonFun.weldWidgetIds.upstreamPipeNo]);
                    break;
                case commonFun.forms.Bend.formId:
                    upstreamAssetData = bends.find(x => x["Unique Id"] == weld[commonFun.weldWidgetIds.upstreamPipeNo]);
                    break;
                case commonFun.forms.valve.formId:
                    upstreamAssetData = valves.find(x => x["Unique Id"] == weld[commonFun.weldWidgetIds.upstreamPipeNo]);
                    break;
                default:
                    upstreamAssetData = pipes.find(x => x[commonFun.pipeWidgetIds.pipeNo] == weld[commonFun.weldWidgetIds.upstreamPipeNo]);
                    break;
            }

            switch (weld[commonFun.weldWidgetIds.downstreamFormId]) {
                case commonFun.forms.Pipe.formId:
                    downstreamAssetData = pipes.find(x => x[commonFun.pipeWidgetIds.pipeNo] == weld[commonFun.weldWidgetIds.downstreamPipeNo]);
                    break;
                case commonFun.forms.Elbow.formId:
                    downstreamAssetData = elbows.find(x => x["Unique Id"] == weld[commonFun.weldWidgetIds.downstreamPipeNo]);
                    break;
                case commonFun.forms.Cap.formId:
                    downstreamAssetData = caps.find(x => x["Unique Id"] == weld[commonFun.weldWidgetIds.downstreamPipeNo]);
                    break;
                case commonFun.forms.Tee.formId:
                    downstreamAssetData = tees.find(x => x["Unique Id"] == weld[commonFun.weldWidgetIds.downstreamPipeNo]);
                    break;
                case commonFun.forms.Reducer.formId:
                    downstreamAssetData = reducers.find(x => x["Unique Id"] == weld[commonFun.weldWidgetIds.downstreamPipeNo]);
                    break;
                case commonFun.forms.Bend.formId:
                    downstreamAssetData = bends.find(x => x["Unique Id"] == weld[commonFun.weldWidgetIds.downstreamPipeNo]);
                    break;
                case commonFun.forms.valve.formId:
                    downstreamAssetData = valves.find(x => x["Unique Id"] == weld[commonFun.weldWidgetIds.downstreamPipeNo]);
                    break;
                default:
                    downstreamAssetData = pipes.find(x => x[commonFun.pipeWidgetIds.pipeNo] == weld[commonFun.weldWidgetIds.downstreamPipeNo]);
                    break;
            }

            if (upstreamAssetData) {
                let weldData = { ...weld, ...upstreamAssetData };
                mainlineWeldingData.push(weldData);
            }
            if (downstreamAssetData) {
                let weldData = { ...weld, ...downstreamAssetData };
                mainlineWeldingData.push(weldData);
            }
        }

        callback(mainlineWeldingData);
    } catch (err) {
        console.error("Error preparing mainline welding data:", err);
        callback([]);
    }
}



async function fetchWeldedAssetsForWeldingReport(uniqueAssets, data, callback) {
    let weldedAssets = {};
    let query = {
        $or: [  
            { "projectId": ObjectId.createFromHexString(data.projectId) },
            { "projectId": data.projectId }
        ],
        "uniqueId": { $in: uniqueAssets }
    };
        let pipesData = await fetchPipes(query);
        let elbowsData = await fetchElbows(query);
        let capsData = await fetchCaps(query);
        let teesData = await fetchTees(query);
        let reducersData = await fetchReducers(query);
        let bendsData = await fetchBends(query);
        let valvesData = await fetchValves(query);

        weldedAssets.pipes = pipesData;
        weldedAssets.elbows = elbowsData;
        weldedAssets.caps = capsData;
        weldedAssets.tees = teesData;
        weldedAssets.reducers = reducersData;
        weldedAssets.bends = bendsData;
        weldedAssets.valves = valvesData;
        callback(weldedAssets);
}

async function fetchPipes(query) {
    const db = client.db("AGPTRIAL");
    const SteelPipes = db.collection('SteelPipe');
    return SteelPipes.find(query).project({
        _id: 0,
        [commonFun.pipeWidgetIds.pipeNo]: 1,
        [commonFun.pipeWidgetIds.heatNo]: 1,
        [commonFun.pipeWidgetIds.coatingNo]: 1,
        [commonFun.pipeWidgetIds.lengthM]: 1,
        [commonFun.pipeWidgetIds.bendDetail]: 1,
        [commonFun.pipeWidgetIds.upstreamWeld]: 1,
        [commonFun.pipeWidgetIds.downstreamWeld]: 1,
        [commonFun.pipeWidgetIds.wallThickness]: 1,
        [commonFun.pipeWidgetIds.stringing]: 1,
        [commonFun.pipeWidgetIds.coating]: 1,
        [commonFun.pipeWidgetIds.formId]: 1
    }).toArray();
}

async function fetchElbows(query) {
    return new Promise((resolve) => {
        weldedAssetsQueryExcecution(commonFun.forms.Elbow.formId, query, resolve);
    });
}

async function fetchCaps(query) {
    return new Promise((resolve) => {
        weldedAssetsQueryExcecution(commonFun.forms.Cap.formId, query, resolve);
    });
}

async function fetchTees(query) {
    return new Promise((resolve) => {
        weldedAssetsQueryExcecution(commonFun.forms.Tee.formId, query, resolve);
    });
}

async function fetchReducers(query) {
    return new Promise((resolve) => {
        weldedAssetsQueryExcecution(commonFun.forms.Reducer.formId, query, resolve);
    });
}

async function fetchBends(query) {
    return new Promise((resolve) => {
        weldedAssetsQueryExcecution(commonFun.forms.Bend.formId, query, resolve);
    });
}

async function fetchValves(query) {
    return new Promise((resolve) => {
        weldedAssetsQueryExcecution(commonFun.forms.valve.formId, query, resolve);
    });
}

async function weldedAssetsQueryExcecution(formId, query, callback) {
    try {
        commonFunction.fetchAssetCollection(formId, async function (collectionName) {
            const db = client.db("AGPTRIAL");
            const collection = db.collection(collectionName);
            try {
                const assets = await collection.find(query).toArray();
                callback(assets);
            } catch (err) {
                console.error('Error fetching assets:', err);
                callback([]);
            }
        });
    } catch (err) {
        console.error('Error fetching collection:', err);
        callback([]);
    }
}



function dateRangeCalculation(body) {
    let dateRange = {};
    let today = new Date();

    if (body.fromdate && body.todate) {
        // Ensure the dates are parsed correctly
        let fromdate = new Date(parseInt(body.fromdate));
        let todate = new Date(parseInt(body.todate));
        fromdate = new Date(fromdate.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
        todate = new Date(todate.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));

        if (isNaN(fromdate) || isNaN(todate)) {
            console.error("Invalid date format");
            return { error: "Invalid date format" };
        }

        let noOfDays = (todate - fromdate) / (1000 * 3600 * 24);

        if (noOfDays > 1) {
            let readableFromDate = fromdate.getDate() + '-' + (fromdate.getMonth() + 1) + '-' + fromdate.getFullYear();
            let readableToDate = todate.getDate() + '-' + (todate.getMonth() + 1) + '-' + todate.getFullYear();

            dateRange.today = readableFromDate + " to " + readableToDate;
            dateRange.previous = "Before " + readableFromDate;
            dateRange.vendorDate = readableFromDate + " to " + readableToDate;
            dateRange.reportNo = true;
        } else if (today.setHours(0, 0, 0, 0) === fromdate.setHours(0, 0, 0, 0)) {
            dateRange.today = "Today";
            dateRange.previous = "Previous";
            dateRange.vendorDate = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
        } else {
            let readableFromDate = fromdate.getDate() + '-' + (fromdate.getMonth() + 1) + '-' + fromdate.getFullYear();
            dateRange.today = readableFromDate;
            dateRange.previous = "Before " + readableFromDate;
            dateRange.vendorDate = readableFromDate;
        }
    } else {
        dateRange.today = "Today";
        dateRange.previous = "Previous";
        dateRange.vendorDate = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
    }

    return dateRange;
}


async function fetchReportNumber(data, callback) {
    try {
        await client.connect();
        const db = client.db("AGPTRIAL"); // replace with your database name
        const reportsTrack = db.collection('ReportsTracking');

        if (!data.fromdate || getDaysDifference(data.fromdate, data.todate) <= 1) {
            let date = (data.fromdate || data.date || new Date());
            date = new Date(date);
            date = date.getDate() + '-' + (date.getMonth() + 1) + '-' + date.getFullYear();

            let track = await reportsTrack.find({ projectId: ObjectId.createFromHexString(data.projectId), reportName: data.reportName, generatedTime: date }).sort({ generatedTime: -1 }).toArray();
            track = track[0]; // get the first record if it exists
            if (track) {
                callback(track.reportNo);
            } else {
                track = await reportsTrack.find({ projectId: ObjectId.createFromHexString(data.projectId), reportName: data.reportName }).sort({ reportNo: -1 }).toArray();
                track = track[0]; // get the first record if it exists
                if (track) {
                    saveReportNumber(data, date, track.reportNo + 1, callback);
                } else {
                    saveReportNumber(data, date, 1, callback);
                }
            }
        } else {
            callback("");
        }
    } catch (err) {
        console.error("Error fetching report number:", err);
        callback("");
    }
}

var saveReportNumber =async function (data, date, reportNo, callback) {
    // console.log("data",data);

    var reportData = {
        projectId: ObjectId.createFromHexString(data.projectId),
        reportName: data.reportName,
        generatedTime: date,
        reportNo: reportNo
    };

    const report = await client.db("AGPTRIAL").collection("ReportsTracking").insertOne(reportData);
    callback(report ? report.reportNo : "");

}

function getDaysDifference(fromdate, todate) {
    var fromDateTime = new Date(fromdate).getTime();
    var toDateTime = new Date(todate).getTime();
    return (toDateTime - fromDateTime) / (1000 * 60 * 60 * 24);
}



async function fetchActivityProgress(data, callback) {
    try {
        await client.connect();
        data=JSON.parse(JSON.stringify(data))
        const db = client.db("AGPTRIAL");
        const record = await client.db("AGPTRIAL").collection('AssetsForm').find({ _id: ObjectId.createFromHexString(data.formid) }).toArray();
        var collectionName;
        if (record.length === 0 || !record.length) {
            let ActRecord = await client.db("AGPTRIAL").collection('Activityforms').find({ _id: ObjectId.createFromHexString(data.formid) }).toArray();
            collectionName = "Activity" + ActRecord[0].name.replace(/[^a-zA-Z0-9]/g, '')
        } else {
            var equip=record[0].objectType;
            collectionName = equip + record[0].name.replace(/[^a-zA-Z0-9]/g, '');
        }

        const collection = db.collection(collectionName);

        let fromDate, toDate;
        if (data.fromdate && data.todate) {
            fromDate = new Date(parseInt(data.fromdate));
            toDate = new Date(parseInt(data.todate));
        } else {
            fromDate = new Date();
            fromDate.setHours(0, 0, 0, 0);
            toDate = new Date();
        }
        const projectId = ObjectId.createFromHexString(data.projectId);
        const formId = data.formid;
        if (isNaN(fromDate) || isNaN(toDate)) {
            console.error("Invalid date format");
        } else {
            fromDate = fromDate.toISOString();
            toDate = toDate.toISOString();
        }
        let pipeline;

        switch (formId) {
            case commonFun.forms.RowCleaningandGrading.formId:
                pipeline = [
                    {
                        $facet: {
                            "Today": [
                                { $match: { "lastUpdatedDate": { $gte: fromDate, $lte: toDate }, "projectId": projectId, "Id_8027990380": { $ne: "" } } },
                                { $addFields: { convertedLength: { $toDecimal: "$Id_8027990380" } } },
                                { $group: { _id: null, "Total": { $sum: '$convertedLength' } } },
                                { $project: { Total: "$Total", _id: 0 } }
                            ],
                            "Previous": [
                                { $match: { "lastUpdatedDate": { $lte: fromDate }, "projectId": projectId, "Id_8027990380": { $ne: "" } } },
                                { $addFields: { convertedLength: { $toDecimal: "$Id_8027990380" } } },
                                { $group: { _id: null, "Total": { $sum: '$convertedLength' } } },
                                { $project: { Total: "$Total", _id: 0 } }
                            ]
                        }
                    }
                ];
                break;
            case commonFun.forms.Lowering.formId:
                pipeline = [
                    {
                        $facet: {
                            "Today": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $gte: fromDate,
                                            $lte: toDate
                                        },
                                        "projectId": projectId,
                                        "Id_2968391615": { $ne: "" }
                                    }
                                },
                                {
                                    $addFields: {
                                        convertedLength: { $toDecimal: "$Id_2968391615" },
                                    }
                                },
                                {
                                    $group: {
                                        _id: null,
                                        "Total": { $sum: '$convertedLength' }
                                    }
                                },
                                { $project: { Total: "$Total", _id: 0 } }
                            ],
                            "Previous": [
                                {
                                    $match: {
                                        "lastUpdatedDate": {
                                            $lte: fromDate
                                        },
                                        "projectId": projectId,
                                        "Id_2968391615": { $ne: "" }
                                    }
                                },
                                {
                                    $addFields: {
                                        convertedLength: { $toDecimal: "$Id_2968391615" },
                                    }
                                },
                                {
                                    $group: {
                                        _id: null,
                                        "Total": { $sum: '$convertedLength' }
                                    }
                                },
                                { $project: { Total: "$Total", _id: 0 } }
                            ],
                            "TodaySections": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $gte: fromDate,
                                            $lte: toDate
                                        },
                                        "projectId": projectId,
                                    }
                                },
                                { $group: { _id: null, totalSections: { $sum: 1 } } },
                                { $project: { _id: 0 } }
                            ],
                            "PreviousSections": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $lte: fromDate
                                        },
                                        "projectId": projectId,
                                    }
                                },
                                { $group: { _id: null, totalSections: { $sum: 1 } } },
                                { $project: { _id: 0 } }
                            ]
                        }
                    }
                ];
                break;
            case commonFun.forms.Stringing.formId:
                pipeline = [
                    {
                        $facet: {
                            "Today": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $gte: fromDate,
                                            $lte: toDate
                                        },
                                        "projectId": projectId,
                                        "Id_9825157255": { $ne: "" }
                                    }
                                },
                                {
                                    $addFields: {
                                        convertedLength: { $toDecimal: "$Id_9825157255" },
                                    }
                                },
                                {
                                    $group: {
                                        _id: null,
                                        "Total": { $sum: '$convertedLength' }
                                    }
                                },
                                { $project: { Total: "$Total", _id: 0 } }
                            ],
                            "Previous": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $lte: fromDate
                                        },
                                        "projectId": projectId,
                                        "Id_9825157255": { $ne: "" }
                                    }
                                },
                                {
                                    $addFields: {
                                        convertedLength: { $toDecimal: "$Id_9825157255" },
                                    }
                                },
                                {
                                    $group: {
                                        _id: null,
                                        "Total": { $sum: '$convertedLength' }
                                    }
                                },
                                { $project: { Total: "$Total", _id: 0 } }
                            ],
                            "TodayPipes": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $gte: fromDate,
                                            $lte: toDate
                                        },
                                        "projectId": projectId,
                                    }
                                },
                                { $group: { _id: null, totalPipes: { $sum: 1 } } },
                                { $project: { _id: 0 } }
                            ],
                            "PreviousPipes": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $lte: fromDate
                                        },
                                        "projectId": projectId,
                                    }
                                },
                                { $group: { _id: null, totalPipes: { $sum: 1 } } },
                                { $project: { _id: 0 } }
                            ]
                        }
                    }
                ];
                break;
            case commonFun.forms.Trenching.formId:
                pipeline = [
                    {
                        $facet: {
                            "soilToday": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $gte: fromDate,
                                            $lte: toDate
                                        },
                                        "projectId": projectId,
                                        "Soil": "Yes"
                                    }
                                },
                                { $group: { _id: null, total: { $sum: 1 } } },
                                { $project: { _id: 0 } }
                            ],
                            "soilPrevious": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $lte: fromDate
                                        },
                                        "projectId": projectId,
                                        "Soil": "Yes"
                                    }
                                },
                                { $group: { _id: null, total: { $sum: 1 } } },
                                { $project: { _id: 0 } }
                            ],
                            "tarToday": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $gte: fromDate,
                                            $lte: toDate
                                        },
                                        "projectId": projectId,
                                        "Tar": "Yes"
                                    }
                                },
                                { $group: { _id: null, total: { $sum: 1 } } },
                                { $project: { _id: 0 } }
                            ],
                            "tarPrevious": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $lte: fromDate
                                        },
                                        "projectId": projectId,
                                        "Tar": "Yes"
                                    }
                                },
                                { $group: { _id: null, total: { $sum: 1 } } },
                                { $project: { _id: 0 } }
                            ]
                        }
                    }
                ];
                break;
            case commonFun.forms.Welding.formId:
                pipeline = [
                    {
                        $facet: {
                            "Today": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $gte: fromDate,
                                            $lte: toDate
                                        },
                                        "projectId": projectId,
                                    }
                                },
                                { $group: { _id: null, totalJoints: { $sum: 1 } } },
                                { $project: { _id: 0 } }
                            ],
                            "Previous": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $lte: fromDate
                                        },
                                        "projectId": projectId,
                                    }
                                },
                                { $group: { _id: null, totalJoints: { $sum: 1 } } },
                                { $project: { _id: 0 } }
                            ]
                        }
                    }
                ];
                break;
            case commonFun.forms.Radiography.formId:
                pipeline = [
                    {
                        $facet: {
                            "Today": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $gte: fromDate,
                                            $lte: toDate
                                        },
                                        "projectId": projectId,
                                        "Id_2686277068": "Accepted"
                                    }
                                },
                                { $group: { _id: null, Total: { $sum: 1 } } },
                                { $project: { _id: 0 } }
                            ],
                            "Previous": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $lte: fromDate
                                        },
                                        "projectId": projectId,
                                        "Id_2686277068": "Accepted"
                                    }
                                },
                                { $group: { _id: null, Total: { $sum: 1 } } },
                                { $project: { _id: 0 } }
                            ],
                            "TodayRepairs": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $gte: fromDate,
                                            $lte: toDate
                                        },
                                        "projectId": projectId,
                                        "Id_2686277068": "Not accepted"
                                    }
                                },
                                { $group: { _id: null, Total: { $sum: 1 } } },
                                { $project: { _id: 0 } }
                            ],
                            "PreviousRepairs": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $lte: fromDate
                                        },
                                        "projectId": projectId,
                                        "Id_2686277068": "Not accepted"
                                    }
                                },
                                { $group: { _id: null, Total: { $sum: 1 } } },
                                { $project: { _id: 0 } }
                            ],
                            "TodayRepairAccepts": [
                                {
                                    $match: {
                                        "lastUpdatedDate": {
                                            $gte: fromDate,
                                            $lte: toDate
                                        },
                                        "projectId": projectId,
                                        "Id_2686277068": "Not accepted"

                                    }
                                },
                                {
                                    $project: { Id_9516348963: 1, _id: 0 }
                                },
                                {
                                    $group: {
                                        _id: null,
                                        weldNo: {
                                            $addToSet: "$Id_9516348963"
                                        }
                                    }
                                },
                                { $unwind: "$weldNo" },
                                {
                                    $lookup:
                                    {
                                        from: "ActivityWeldingrepairactivity",
                                        let: { jointNo: "$weldNo" },
                                        pipeline: [
                                            {
                                                $match:
                                                {
                                                    $expr:
                                                    {
                                                        $and:
                                                            [
                                                                { $eq: ["$Id_8953245505", "$$jointNo"] },
                                                                { $eq: ["$projectId", projectId] },
                                                                { $eq: ["$Id_7555712943", "Accepted"] }
                                                            ]
                                                    }
                                                }
                                            },
                                            { $project: { Id_8953245505: 0, _id: 0 } }
                                        ],
                                        as: "repairAcceptables"
                                    }
                                },
                                {
                                    "$group": {
                                        "_id": null,
                                        "Total": { "$sum": { "$size": "$repairAcceptables" } }
                                    }
                                }
                            ],
                            "PreviousRepairAccepts": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $lte: fromDate
                                        },
                                        "projectId": projectId,
                                        "Id_2686277068": "Not accepted"
                                    }
                                },
                                {
                                    $project: { Id_9516348963: 1, _id: 0 }
                                },
                                {
                                    $group: {
                                        _id: null,
                                        weldNo: {
                                            $addToSet: "$Id_9516348963"
                                        }
                                    }
                                },
                                { $unwind: "$weldNo" },
                                {
                                    $lookup:
                                    {
                                        from: "ActivityWeldingrepairactivity",
                                        let: { jointNo: "$weldNo" },
                                        pipeline: [
                                            {
                                                $match:
                                                {
                                                    $expr:
                                                    {
                                                        $and:
                                                            [
                                                                { $eq: ["$Id_8953245505", "$$jointNo"] },
                                                                { $eq: ["$projectId", projectId] },
                                                                { $eq: ["$Id_7555712943", "Accepted"] }
                                                            ]
                                                    }
                                                }
                                            },
                                            { $project: { Id_8953245505: 0, _id: 0 } }
                                        ],
                                        as: "repairAcceptables"
                                    }
                                },
                                {
                                    "$group": {
                                        "_id": null,
                                        "Total": { "$sum": { "$size": "$repairAcceptables" } }
                                    }
                                }
                            ]
                        }
                    }
                ];
                break;
            case commonFun.forms.Coating.formId:
                pipeline = [
                    {
                        $facet: {
                            "Today": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $gte: fromDate,
                                            $lte: toDate
                                        },
                                        "projectId": projectId,
                                    }
                                },
                                { $group: { _id: null, Total: { $sum: 1 } } },
                                { $project: { _id: 0 } }
                            ],
                            "Previous": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $lte: fromDate
                                        },
                                        "projectId": projectId,
                                    }
                                },
                                { $group: { _id: null, Total: { $sum: 1 } } },
                                { $project: { _id: 0 } }
                            ]
                        }
                    }
                ];
                break;
            case commonFun.forms.Backfilling.formId:
                pipeline = [
                    // {
                    //     $facet: {
                    //         "Today": [
                    //             { $match: { "lastUpdatedDate": { $gte: fromDate, $lte: toDate }, "projectId": projectId, "Id_1369979094": { $ne: "" } } },
                    //             { $addFields: { convertedLength: { $toDecimal: "$Id_1369979094" } } },
                    //             { $group: { _id: null, "Total": { $sum: '$convertedLength' } } },
                    //             { $project: { Total: "$Total", _id: 0 } }
                    //         ],
                    //         "Previous": [
                    //             { $match: { "lastUpdatedDate": { $lte: fromDate }, "projectId": projectId, "Id_1369979094": { $ne: "" } } },
                    //             { $addFields: { convertedLength: { $toDecimal: "$Id_1369979094" } } },
                    //             { $group: { _id: null, "Total": { $sum: '$convertedLength' } } },
                    //             { $project: { Total: "$Total", _id: 0 } }
                    //         ]
                    //     }
                    // }
                    {
                        $facet: {
                            "Today": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $gte: fromDate,
                                            $lte: toDate
                                        },
                                        "projectId": projectId,
                                        "Id_1567869128": { $ne: "" }
                                    }
                                },
                                {
                                    $addFields: {
                                        convertedLength: { $toDecimal: "$Id_1567869128" },
                                    }
                                },
                                {
                                    $group: {
                                        _id: null,
                                        "Total": { $sum: '$convertedLength' }
                                    }
                                },
                                { $project: { Total: "$Total", _id: 0 } }
                            ],
                            "Previous": [
                                {
                                    $match:
                                    {
                                        "lastUpdatedDate": {
                                            $lte: fromDate
                                        },
                                        "projectId": projectId,
                                        "Id_1567869128": { $ne: "" }
                                    }
                                },
                                {
                                    $addFields: {
                                        convertedLength: { $toDecimal: "$Id_1567869128" },
                                    }
                                },
                                {
                                    $group: {
                                        _id: null,
                                        "Total": { $sum: '$convertedLength' }
                                    }
                                },
                                { $project: { Total: "$Total", _id: 0 } }
                            ]
                        }
                    }
                ];
                break;
            default:
                callback({ message: "Invalid formId", status: 400 });
                return;
        }

        const progress = await collection.aggregate(pipeline).toArray();
        callback(progress);
    } catch (err) {
        callback(err);
    }
}

async function fetchPipeSize(data, callback) {
    try {
        await client.connect();
        const db = client.db("AGPTRIAL");
        const SteelPipes = db.collection('SteelPipe');
        data = JSON.parse(JSON.stringify(data));
        const pipesData = await SteelPipes.find({
            "projectId": ObjectId.createFromHexString(data.projectId),
            $or: [
                { "downstreamWeld": { $in: data.weldNo } },
                { "upstreamWeld": { $in: data.weldNo } }
            ]
        }).toArray();
        if (pipesData.length > 0) {
            let pipeSpec = pipesData[0].Grade;
            callback(pipeSpec);
        } else {
            callback("");
        }
    } catch (err) {
        console.log(err);
        callback("");
    }
}

async function fetchWeldersData(data, callback) {
    let from = new Date();
    from.setHours(0, 0, 0, 0);
    var query = {};
    if (data.fromdate && data.todate) {
        var fromdate = parseInt(data.fromdate);
        var todate = parseInt(data.todate);
        fromdate = new Date(fromdate);
        fromdate = fromdate.toISOString();
        todate = new Date(todate);
        todate = todate.toISOString();

        query.isDeleted = false;
        query.projectId = ObjectId.createFromHexString(data.projectId);
        query.lastUpdatedDate = { "$gt": fromdate, "$lte": todate };
    }
    else {
        var fromdate = new Date(new Date().setDate(new Date().getDate() - 1)).toISOString();
        var todate = new Date().toISOString();
        query = { "projectId": ObjectId.createFromHexString(data.projectId), "isDeleted": false, "lastUpdatedDate": { "$lte": todate, "$gte": fromdate } };
    }
    let pipeline = [
        {
            $match: {
                "projectId": ObjectId.createFromHexString(data.projectId),
                "isDeleted": false
            }
        },
        {
            $project: {
                name: 1,
                welderId: 1,
                _id: 0
            }
        },
        {
            $lookup: {
                from: "SteelWelding",
                let: { welder_id: "$welderId" },
                pipeline: [
                    {
                        $match: {
                            projectId: ObjectId.createFromHexString(data.projectId),
                            isDeleted: false,
                            // $expr: {
                            //     $in: ["$$welder_id", "$Welder Id"]
                            // }
                        }
                    },
                    {
                        $facet: {
                            previousWelds: [
                                {
                                    $match: {
                                        "lastUpdatedDate": { "$lte": fromdate },
                                    }
                                },
                                {
                                    $group: {
                                        _id: null,
                                        count: { $sum: 1 }
                                    }
                                }
                            ],
                            currentWelds: [
                                {
                                    $match: {
                                        lastUpdatedDate: { "$gt": fromdate, "$lte": todate },
                                    }
                                },
                                {
                                    $group: {
                                        _id: null,
                                        count: { $sum: 1 },
                                        jointNumbers: { $push: "$" + commonFun.weldWidgetIds.weldJointNumber }
                                    }
                                }
                            ],
                            currentRTRepairWelds: [
                                {
                                    $match: {
                                        lastUpdatedDate: { "$gte": fromdate, "$lte": todate },
                                        RTRepair: true,
                                    }
                                },
                                {
                                    $group: {
                                        _id: null,
                                        count: { $sum: 1 }
                                    }
                                }
                            ],
                            currentUTRepairWelds: [
                                {
                                    $match: {
                                        lastUpdatedDate: { "$gte": fromdate, "$lte": todate },
                                        UTRepair: true,
                                    }
                                },
                                {
                                    $group: {
                                        _id: null,
                                        count: { $sum: 1 }
                                    }
                                }
                            ],
                            welds: [
                                {
                                    $match: {
                                        lastUpdatedDate: { "$lte": todate }
                                    }
                                },
                                {
                                    $group: {
                                        _id: null,
                                        count: { $sum: 1 }
                                    }
                                }
                            ]
                        }
                    },
                    {
                        $unwind: {
                            path: "$previousWelds",
                            "preserveNullAndEmptyArrays": true
                        }
                    },
                    {
                        $unwind: {
                            path: "$currentWelds",
                            "preserveNullAndEmptyArrays": true
                        }
                    },
                    {
                        $unwind: {
                            path: "$currentRTRepairWelds",
                            "preserveNullAndEmptyArrays": true
                        }
                    },
                    {
                        $unwind: {
                            path: "$currentUTRepairWelds",
                            "preserveNullAndEmptyArrays": true
                        }
                    },
                    {
                        $unwind: {
                            path: "$welds",
                            "preserveNullAndEmptyArrays": true
                        }
                    }
                ],
                as: "weldsData"
            }
        },
        {
            $unwind: {
                path: "$weldsData",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $project: {
                welderId: 1,
                name: 1,
                previousJoints: {
                    $cond: {
                        if: "$weldsData.previousWelds",
                        then: "$weldsData.previousWelds.count",
                        else: 0
                    }
                },
                currentJoints: {
                    $cond: {
                        if: "$weldsData.currentWelds",
                        then: "$weldsData.currentWelds.count",
                        else: 0
                    }
                },
                rtRepairJoints: {
                    $cond: {
                        if: "$weldsData.currentRTRepairWelds",
                        then: "$weldsData.currentRTRepairWelds.count",
                        else: 0
                    }
                },
                utRepairJoints: {
                    $cond: {
                        if: "$weldsData.currentUTRepairWelds",
                        then: "$weldsData.currentUTRepairWelds.count",
                        else: 0
                    }
                },
                totalJoints: {
                    $cond: {
                        if: "$weldsData.welds",
                        then: "$weldsData.welds.count",
                        else: 0
                    }
                },
                jointNumbers: {
                    $cond: {
                        if: "$weldsData.currentWelds",
                        then: "$weldsData.currentWelds.jointNumbers",
                        else: []
                    }
                }
            }
        },
        {
            $lookup: {
                from: "ActivityNDTRadiography",
                let: { "jointNumbers": "$jointNumbers" },
                pipeline: [
                    {
                        $match: {
                            projectId: ObjectId.createFromHexString(data.projectId),
                            $expr: {
                                $in: ["$" + commonFun.radiographyWidgets.weldJointNumber, "$$jointNumbers"]
                            }
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            "RTReviewed": { $sum: 1 }
                        }
                    }
                ],
                as: "RTstats"
            }
        },
        {
            $lookup: {
                from: "ActivityNDTUltrasonic",
                let: { "jointNumbers": "$jointNumbers" },
                pipeline: [
                    {
                        $match: {
                            projectId: ObjectId.createFromHexString(data.projectId),
                            $expr: {
                                $in: ["$" + commonFun.ultrasonicWidgets.jointNumber, "$$jointNumbers"]
                            }
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            "UTReviewed": { $sum: 1 }
                        }
                    }
                ],
                as: "UVstats"
            }
        },
        {
            $unwind: {
                path: "$RTstats",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $unwind: {
                path: "$UVstats",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $addFields: {
                RTReviewed: {
                    $cond: {
                        if: "$RTstats",
                        then: "$RTstats.RTReviewed",
                        else: 0
                    }
                },
                UTReviewed: {
                    $cond: {
                        if: "$UVstats",
                        then: "$UVstats.UTReviewed",
                        else: 0
                    }
                }
            }
        },
        {
            $project: {
                "welderName": "$name",
                "welderId": 1,
                "previously": "$previousJoints",
                "current": "$currentJoints",
                "jointsWelded": "$totalJoints",
                "RTReviewed": "$RTReviewed",
                "RTRepair": "$rtRepairJoints",
                "RTAccepted": {
                    $subtract: ["$RTReviewed", "$rtRepairJoints"]
                },
                "RTRepair%": {
                    $cond: {
                        if: "$RTReviewed",
                        then: {
                            $divide: [
                                {
                                    $toInt: {
                                        $multiply: [
                                            {
                                                $divide: [
                                                    "$rtRepairJoints",
                                                    "$RTReviewed"
                                                ]
                                            },
                                            10000
                                        ]
                                    }
                                },
                                100
                            ]
                        },
                        else: 0
                    }
                },
                "UTReviewed": "$UTReviewed",
                "UTRepair": "$utRepairJoints",
                "UTAccepted": {
                    $subtract: ["$UTReviewed", "$utRepairJoints"]
                },
                "UTRepair%": {
                    $cond: {
                        if: "$UTReviewed",
                        then: {
                            $divide: [
                                {
                                    $toInt: {
                                        $multiply: [
                                            {
                                                $divide: [
                                                    "$utRepairJoints",
                                                    "$UTReviewed"
                                                ]
                                            },
                                            10000
                                        ]
                                    }
                                },
                                100
                            ]
                        },
                        else: 0
                    }
                }
            }
        }
    ];
    let weldersData = await client.db("AGPTRIAL").collection('ActivityWelderPerformanceQualification').aggregate(pipeline).toArray();
    if (weldersData.length) {
        callback(weldersData)
    }
    else {
        callback({message:commonFun.messages.noDataFound,status:commonFun.statusCodes.noDataStatusCode});
    }

}

var fetchPipeData = async function (data, callback) {
    try {
        await client.connect();
        const db = client.db("AGPTRIAL");
        const Welds = db.collection('SteelWelding');
        
        let query = {};
        query.projectId = ObjectId.createFromHexString(data.projectId);
        query.isDeleted = false;

        var weldsData = await Welds.find(query).toArray();
        weldsData=JSON.parse(JSON.stringify(weldsData))
        if (weldsData.length === 0) {
            callback({ message: "No records found", status: 204 });
        } else {
            let weldNos = weldsData.map(x => x[commonFun.weldWidgetIds.weldJointNumber]);
            fetchWeldedAssets(weldNos, data, function (weldedAssets) {
                weldedAssets=JSON.parse(JSON.stringify(weldedAssets));
                assetsSequence(weldsData, weldedAssets, function (assetsInSequence, weldsInSequence) {
                    preparePipebookData(weldsInSequence, assetsInSequence, function (pipeBookData) {
                        callback(pipeBookData);
                    });
                });
            });
        }
    } catch (err) {
        console.error(err);
        callback(commonFun.errorCallback);
    } 
};

async function fetchWeldedAssets(weldNos, data, callback) {
    let weldedAssets = {};
    let query = {
        "projectId": ObjectId.createFromHexString(data.projectId),
        $or: [
            { "downstreamWeld": { $in: weldNos } },
            { "upstreamWeld": { $in: weldNos } }
        ]
    };

    try {
        let pipesData = await fetchPipes(query);
        let elbowsData = await fetchElbows(query);
        let capsData = await fetchCaps(query);
        let teesData = await fetchTees(query);
        let reducersData = await fetchReducers(query);
        let bendsData = await fetchBends(query);
        let valvesData = await fetchValves(query);

        weldedAssets.pipes = pipesData;
        weldedAssets.elbows = elbowsData;
        weldedAssets.caps = capsData;
        weldedAssets.tees = teesData;
        weldedAssets.reducers = reducersData;
        weldedAssets.bends = bendsData;
        weldedAssets.valves = valvesData;

        callback(weldedAssets);
    } catch (err) {
        console.error('Error fetching welded assets:', err);
        callback([]);
    }
}

async function fetchPipes(query) {
    const db = client.db("AGPTRIAL");
    const SteelPipes = db.collection('SteelPipe');
    return SteelPipes.find(query).toArray();
}

async function fetchElbows(query) {
    return new Promise((resolve) => {
        weldedAssetsQueryExcecution(commonFun.forms.Elbow.formId, query, resolve);
    });
}

async function fetchCaps(query) {
    return new Promise((resolve) => {
        weldedAssetsQueryExcecution(commonFun.forms.Cap.formId, query, resolve);
    });
}

async function fetchTees(query) {
    return new Promise((resolve) => {
        weldedAssetsQueryExcecution(commonFun.forms.Tee.formId, query, resolve);
    });
}

async function fetchReducers(query) {
    return new Promise((resolve) => {
        weldedAssetsQueryExcecution(commonFun.forms.Reducer.formId, query, resolve);
    });
}

async function fetchBends(query) {
    return new Promise((resolve) => {
        weldedAssetsQueryExcecution(commonFun.forms.Bend.formId, query, resolve);
    });
}

async function fetchValves(query) {
    return new Promise((resolve) => {
        weldedAssetsQueryExcecution(commonFun.forms.valve.formId, query, resolve);
    });
}

async function weldedAssetsQueryExcecution(formId, query, callback) {
    try {
        commonFunction.fetchAssetCollection(formId, async function (collectionName) {
            const db = client.db("AGPTRIAL");
            const collection = db.collection(collectionName);
            try {
                const assets = await collection.find(query).toArray();
                callback(assets);
            } catch (err) {
                console.error('Error fetching assets:', err);
                callback([]);
            }
        });
    } catch (err) {
        console.error('Error fetching collection:', err);
        callback([]);
    }
}


async function assetsSequence(weldsData, assetsData, callback) {
        let pipes = assetsData.pipes;
        let elbows = assetsData.elbows;
        let caps = assetsData.caps;
        let tees = assetsData.tees;
        let reducers = assetsData.reducers;
        let bends = assetsData.bends;
        let valves = assetsData.valves;
        let weldsInSequence = [];
        let assetsInSequence = [];

        while (weldsData.length) {
            let initialWeldObj = weldsData[0];
            let currentWelbObj = initialWeldObj;
            weldsInSequence.push(currentWelbObj);
            weldsData.splice(0, 1);
            let initialWeldIndex = weldsInSequence.length - 1;
            let continueDownstreamTracing = true;
            let continueUpstreamTracing = true;

            let initialAssetIndex = assetsInSequence.length;

            while (continueDownstreamTracing) {
                let downstreamAssetData;
                currentWelbObj = JSON.parse(JSON.stringify(currentWelbObj));
                switch (currentWelbObj[commonFun.weldWidgetIds.downstreamFormId]) {
                    case commonFun.forms.Pipe.formId:
                        downstreamAssetData = pipes.find(x => x[commonFun.pipeWidgetIds.upstreamWeld] === currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        break;
                    case commonFun.forms.Elbow.formId:
                        downstreamAssetData = elbows.find(x => x[commonFun.pipeWidgetIds.upstreamWeld] === currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        break;
                    case commonFun.forms.Cap.formId:
                        downstreamAssetData = caps.find(x => x[commonFun.pipeWidgetIds.upstreamWeld] === currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        break;
                    case commonFun.forms.Tee.formId:
                        downstreamAssetData = tees.find(x => x[commonFun.pipeWidgetIds.upstreamWeld] === currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        break;
                    case commonFun.forms.Reducer.formId:
                        downstreamAssetData = reducers.find(x => x[commonFun.pipeWidgetIds.upstreamWeld] === currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        break;
                    case commonFun.forms.Bend.formId:
                        downstreamAssetData = bends.find(x => x[commonFun.pipeWidgetIds.upstreamWeld] === currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        break;
                    case commonFun.forms.valve.formId:
                        downstreamAssetData = valves.find(x => x[commonFun.pipeWidgetIds.upstreamWeld] === currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        break;
                    default:
                        downstreamAssetData = pipes.find(x => x[commonFun.pipeWidgetIds.upstreamWeld] === currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        break;
                }
                if (downstreamAssetData) {
                    assetsInSequence.push(downstreamAssetData);
                    let nextWeldIndex = weldsData.findIndex(x => x[commonFun.weldWidgetIds.weldJointNumber] === downstreamAssetData[commonFun.pipeWidgetIds.downstreamWeld]);
                    if (nextWeldIndex > -1) {
                        currentWelbObj = weldsData[nextWeldIndex];
                        weldsInSequence.push(currentWelbObj);
                        weldsData.splice(nextWeldIndex, 1);
                    } else {
                        continueDownstreamTracing = false;
                    }
                } else {
                    continueDownstreamTracing = false;
                }
            }

            while (continueUpstreamTracing) {
                let upstreamAssetData;
                switch (currentWelbObj[commonFun.weldWidgetIds.upstreamFormId]) {
                    case commonFun.forms.Pipe.formId:
                        upstreamAssetData = pipes.find(x => x[commonFun.pipeWidgetIds.downstreamWeld] === currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        break;
                    case commonFun.forms.Elbow.formId:
                        upstreamAssetData = elbows.find(x => x[commonFun.pipeWidgetIds.downstreamWeld] === currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        break;
                    case commonFun.forms.Cap.formId:
                        upstreamAssetData = caps.find(x => x[commonFun.pipeWidgetIds.downstreamWeld] === currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        break;
                    case commonFun.forms.Tee.formId:
                        upstreamAssetData = tees.find(x => x[commonFun.pipeWidgetIds.downstreamWeld] === currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        break;
                    case commonFun.forms.Reducer.formId:
                        upstreamAssetData = reducers.find(x => x[commonFun.pipeWidgetIds.downstreamWeld] === currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        break;
                    case commonFun.forms.Bend.formId:
                        upstreamAssetData = bends.find(x => x[commonFun.pipeWidgetIds.downstreamWeld] === currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        break;
                    case commonFun.forms.valve.formId:
                        upstreamAssetData = valves.find(x => x[commonFun.pipeWidgetIds.downstreamWeld] === currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        break;
                    default:
                        upstreamAssetData = pipes.find(x => x[commonFun.pipeWidgetIds.downstreamWeld] === currentWelbObj[commonFun.weldWidgetIds.weldJointNumber]);
                        break;
                }
                if (upstreamAssetData) {
                    assetsInSequence.splice(initialAssetIndex, 0, upstreamAssetData);
                    let nextWeldIndex = weldsData.findIndex(x => x[commonFun.weldWidgetIds.weldJointNumber] === upstreamAssetData[commonFun.pipeWidgetIds.upstreamWeld]);
                    if (nextWeldIndex > -1) {
                        currentWelbObj = weldsData[nextWeldIndex];
                        weldsInSequence.splice(initialWeldIndex, 0, currentWelbObj);
                        weldsData.splice(nextWeldIndex, 1);
                    } else {
                        continueUpstreamTracing = false;
                    }
                } else {
                    continueUpstreamTracing = false;
                }
            }
        }

        callback(assetsInSequence, weldsInSequence);
}


function preparePipebookData(weldsData, assetsInSequence, callback) {
    let pipeBookData = [];
    async.forEachSeries(assetsInSequence, function (asset, nextAsset) {
        let pipebookObj = {};
        let upstreamWeld;
        let downStreamWeld;
        switch (asset.formId.toString()) {

            case commonFun.forms.Pipe.formId: {
                // asset["Pipe No"] = asset["Elbow No"];
                // console.log("Pipe", asset)
                break;
            }
            case commonFun.forms.Elbow.formId: {
                asset["Pipe No"] = asset["Elbow No"];
                asset["Coating No"] = asset["Coating Number"];
                asset["Heat No"] = asset["Heat No"];
                asset["Wall Thickness"] = asset["Wall Thickness (mm)"];
                asset["Stringing"] = formatDate(asset["Stringing Date"]);

                break;
            }
            case commonFun.forms.Cap.formId: {
                asset["Pipe No"] = asset["Cap No"];
                asset["Length (m)"] = asset["Length"];
                asset["Wall Thickness"] = asset["Wall Thickness (mm)"];
                asset["Stringing"] = formatDate(asset["Stringing Date"]);

                break;
            }
            case commonFun.forms.Tee.formId: {
                asset["Pipe No"] = asset["Tee No"];
                asset["Coating No"] = asset["Coating Number"];
                asset["Heat No"] = asset["Batch No"];
                asset["Wall Thickness"] = asset["Wall Thickness (mm)"];
                if(asset["Stringing Report No"])
                asset["Stringing"] = asset["Stringing Report No"]+"/" +formatDate(asset["Stringing Date"]);
                else{
                    asset["Stringing"] = formatDate(asset["Stringing Date"]);
                }
                break;
            }
            case commonFun.forms.Reducer.formId: {
                asset["Pipe No"] = asset["Asset Id"];
                asset["Heat No"] = asset["Batch No"];
                asset["Wall Thickness"] = asset["Wall Thickness (mm)"];
                if(asset["Stringing Report No"])
                asset["Stringing"] = asset["Stringing Report No"]+"/" +formatDate(asset["Stringing Date"]);
                else{
                    asset["Stringing"] = formatDate(asset["Stringing Date"]);
                }

                break;
            }
            case commonFun.forms.Bend.formId: {
                asset["Pipe No"] = asset["Bend Number"];
                asset["Coating No"] = asset["Coating Number"];
                asset["Heat No"] = asset["Heat No"];
                asset["Bend Details"] = asset["Angle"];
                asset["Wall Thickness"] = asset["Wall Thickness (mm)"];
                asset["Bend Date"] = asset["Date Installed"];
                if(asset["Date Installed"] && new Date(asset["Date Installed"])!="Invalid Date") {
                    let date = new Date(asset["Date Installed"])
                    asset["Bend Date"] = date.getDate()+"-"+(date.getMonth()+1)+"-"+date.getFullYear();
                }
                asset["Stringing"] = formatDate(asset["Stringing Date"]);
                break;
            }
            case commonFun.forms.valve.formId: {
                asset["Pipe No"] = asset["Asset Id"];
                asset["Heat No"] = asset["Batch No"];
                asset["Wall Thickness"] = asset["Wall Thickness (mm)"];
                if(asset["Stringing Report No"])
                asset["Stringing"] = asset["Stringing Report No"]+"/" +formatDate(asset["Stringing Date"]);
                else{
                    asset["Stringing"] = formatDate(asset["Stringing Date"]);
                }

                break;
            }
            default: {
                break;
            }
        }
        pipebookObj = { ...pipebookObj, ...asset };
        if(asset[commonFun.pipeWidgetIds.downstreamWeld]) {
            let downstreamWeldIndex = weldsData.findIndex(x => x[commonFun.weldWidgetIds.weldJointNumber] == asset[commonFun.pipeWidgetIds.downstreamWeld]);
            if (downstreamWeldIndex > -1)
                downStreamWeld = weldsData[downstreamWeldIndex];
        }
        if(downStreamWeld) {
            let pipebookObj2 = { ...pipebookObj, ...downStreamWeld };
            pipeBookData.push(pipebookObj2);
        } else {
            pipeBookData.push(pipebookObj);
        }
        nextAsset();
    }, function (err) {
        callback(pipeBookData);
    })
}

function formatDate(inputDate){
    if(inputDate) {
        let date = new Date(inputDate);
        let output = date.getDate()+'-' + (date.getMonth()+1) + '-'+date.getFullYear();
        return output;
    } else {
        return " ";
    }
}

async function fetchProgressData(data, callback) {
    var records = {};
    let date = (data.date || data.fromdate);

    try {
        const db = client.db("AGPTRIAL");

        var progressquery = {
            projectId: ObjectId.createFromHexString(data.projectId),
            date: new Date(date).toLocaleDateString()
        };
        records.progressRecords = await db.collection('InProgressRecords').find(progressquery).toArray();

        var fromdate = new Date(new Date(date).setHours(0, 0, 0, 0)).toISOString();
        var todate = new Date(new Date(date).setHours(23, 59, 59, 999)).toISOString();
        var dailyCommentsQuery = {
            projectId: ObjectId.createFromHexString(data.projectId),
            submittedTime: {
                "$gt": fromdate,
                "$lte": todate
            }
        };
        const dailyCommentsCollection = db.collection('DailyComments');
        records.dailyCommentsrecords = await dailyCommentsCollection.find(dailyCommentsQuery).toArray();

        callback(records);
    } catch (err) {
        console.error("Error fetching progress data:", err);
        callback({ message: 'Error fetching progress data', status: 500 });
    }
}

async function fetchLevelAndDGPSData(data, callback) {
    try {
        await client.connect();
        const db = client.db("AGPTRIAL");
        const Welds = db.collection('SteelWelding');
        const SteelPipes = db.collection('SteelPipe');

        let query = { projectId: ObjectId.createFromHexString(data.taskid ? data.taskid : data.projectId), isDeleted: false };
        
        if (data.fromdate && data.todate) {
            let fromdate = new Date(parseInt(data.fromdate)).toISOString();
            let todate = new Date(parseInt(data.todate)).toISOString();
            query.submittedTime = { $gte: fromdate, $lte: todate };
        } else {
            query.lastUpdatedDate = { "$lte": new Date().toISOString() };
        }

        const weldsData = await Welds.find(query).toArray();
        if (weldsData.length === 0) {
            callback({ message: "No records found", status: 204 });
            return;
        }

        let weldedAssets = [];
        for (const weldData of weldsData) {
            let obj = {
                km: weldData[commonFun.weldWidgetIds.km],
                geoData: weldData["geoData"],
                jointNo: weldData[commonFun.weldWidgetIds.weldJointNumber]
            };

            let pipeQuery = { projectId: ObjectId.createFromHexString(data.projectId), "Pipe No": weldData[commonFun.weldWidgetIds.upstreamPipeNo] };
            let pipeProjection = { Length: 1, _id: 0 };

            const pipesData = await SteelPipes.findOne(pipeQuery, pipeProjection);
            obj.length = pipesData ? pipesData["Length"] : " ";

            const trenchingCollection = "ActivityTrenching";
            const trenchDepth = await db.collection(trenchingCollection).findOne({ 'projectId': ObjectId.createFromHexString(data.projectId), "Id_1109833595": weldData[commonFun.weldWidgetIds.weldJointNumber] }, { projection: { Id_9708437483: 1, _id: 0 } });
            obj.trenchDepth = trenchDepth ? trenchDepth[commonFun.trenchingWidgets.trenchDepth] : " ";

            const loweringCollection = "ActivityLowering";
            const lowering = await db.collection(loweringCollection).findOne({ 'projectId': ObjectId.createFromHexString(data.projectId), "Id_2736750530": weldData[commonFun.weldWidgetIds.weldJointNumber] }, { projection: { Id_9370696042: 1, _id: 0 } });
            obj.topCover = lowering ? lowering[commonFun.loweringWidgetIds.topCover] : " ";

            const backfillingCollection = "ActivityBackfilling";
            const backfilling = await db.collection(backfillingCollection).findOne({ 'projectId': ObjectId.createFromHexString(data.projectId), "Id_2542874873": weldData[commonFun.weldWidgetIds.weldJointNumber] }, { projection: { Id_5564557531: 1, _id: 0 } });
            obj.warningMatLevel = backfilling ? backfilling[commonFun.backFillingWidgetIds.warningMatLevel] : " ";

            weldedAssets.push(obj);
        }
        callback(weldedAssets);
    } catch (err) {
        console.error("Error fetching level and DGPS data:", err);
        callback({ message: "Error fetching data", status: 500 });
    }
}

const fetchDPTReportsData = async (data, form, callback) => {
    await client.connect();
    const db = client.db("AGPTRIAL");
    const record = await client.db("AGPTRIAL").collection('AssetsForm').find({ _id: ObjectId.createFromHexString(data.formid) }).toArray();
    var collectionName;
    if (record.length === 0 || !record.length) {
        let ActRecord = await client.db("AGPTRIAL").collection('Activityforms').find({ _id: ObjectId.createFromHexString(data.formid) }).toArray();
        collectionName = "Activity" + ActRecord[0].name.replace(/[^a-zA-Z0-9]/g, '')
    } else {
        var equip=record[0].objectType || record.objectType || "Steel";
        collectionName = equip + record[0].name.replace(/[^a-zA-Z0-9]/g, '')
    }

    const collection = db.collection(collectionName);
    let query = {};

    if (data.fromdate && data.todate) {
        let fromdate = new Date(parseInt(data.fromdate)).toISOString();
        let todate = new Date(parseInt(data.todate)).toISOString();

        query.projectId = ObjectId.createFromHexString(data.projectId);
        query.submittedTime = { "$gt": fromdate, "$lte": todate };
    } else {
        query = { "projectId": ObjectId.createFromHexString(data.projectId), "lastUpdatedDate": { "$lte": new Date().toISOString() } };
    }

    try {
        let records = await collection.find(query).toArray();

        if (records.length === 0) {
            callback({ "message": "No records found", status: 204 });
            return;
        }

        let weldsQuery = {
            projectId: ObjectId.createFromHexString(data.projectId),
            isDeleted: false
        };

        let weldProjection = {
            _id: 0,
            [commonFun.weldWidgetIds.upstreamPipeNo]: 1,
            [commonFun.weldWidgetIds.downstreamPipeNo]: 1,
            [commonFun.weldWidgetIds.weldType]: 1,
            [commonFun.weldWidgetIds.weldJointNumber]: 1
        };

        let weldsData = await client.db("AGPTRIAL").collection('SteelWelding').find(weldsQuery).project(weldProjection).toArray();
        let dptRecordsIncludingWeldData = [];

        for (let dptRecord of records) {
            if (dptRecord["Id_4255312805"]) {
                let weldObjIndex = weldsData.findIndex(x => x[commonFun.weldWidgetIds.weldJointNumber] == dptRecord["Id_4255312805"]);
                let weldObj = weldsData[weldObjIndex];
                if (weldObj) {
                    dptRecord["assets"] = (weldObj[commonFun.weldWidgetIds.upstreamPipeNo] || "-") + ", " + (weldObj[commonFun.weldWidgetIds.downstreamPipeNo] || "-");
                    dptRecord["weldType"] = weldObj[commonFun.weldWidgetIds.weldType] || " ";
                }
            }
            dptRecordsIncludingWeldData.push(dptRecord);
        }
        callback(dptRecordsIncludingWeldData);
    } catch (err) {
        console.error("Error fetching DPT Reports Data:", err);
        callback({ "message": "Error fetching data", status: 500 });
    }
};


async function fetchMDPEProgressData(data, callback) {
    let records = {};
    let date = new Date(data.date || data.fromdate).toLocaleDateString();

    try {
        await client.connect();
        const db = client.db("AGPTRIAL");
        
        await async.parallel([
            async function getProgressRecords(cb) {
                let progressquery = {
                    projectId: ObjectId.createFromHexString(data.projectId),
                    date: date
                };
                try {
                    let progressRecords = await db.collection('InProgressRecords').find(progressquery).toArray();
                    records.progressRecords = progressRecords;
                    cb();
                } catch (err) {
                    console.log("Error fetching progress records:", err);
                    records.progressRecords = [];
                    cb(err);
                }
            },
            async function getDailyComments(cb) {
                let fromdate = new Date(new Date(date).setHours(0, 0, 0, 0)).toISOString();
                let todate = new Date(new Date(date).setHours(23, 59, 59, 999)).toISOString();
                let dailyCommentsQuery = {
                    projectId: ObjectId.createFromHexString(data.projectId),
                    submittedTime: { "$gt": fromdate, "$lte": todate }
                };
                try {
                    let dailyCommentsrecords = await db.collection('MDPEDailyCommentsOptional').find(dailyCommentsQuery).toArray();
                    records.dailyCommentsrecords = dailyCommentsrecords;
                    cb();
                } catch (err) {
                    console.log("Error fetching daily comments records:", err);
                    records.dailyCommentsrecords = [];
                    cb(err);
                }
            }
        ], function (err) {
            if (err) {
                callback({ message: "Error fetching data", status: 500 });
            } else {
                callback(records);
            }
        });
    } catch (err) {
        console.error("Error connecting to the database:", err);
        callback({ message: "Error fetching data", status: 500 });
    }
}




async function fetchPEReportsData(data, form, callback) {
    let resultObj = {};
    let fittings = [];
    let query = {};

    if (data.fromdate && data.todate) {
        let fromdate = new Date(parseInt(data.fromdate)).toISOString();
        let todate = new Date(parseInt(data.todate)).toISOString();
        query.projectId = ObjectId.createFromHexString(data.projectId);
        query.submittedTime = { "$gt": fromdate, "$lte": todate };
    } else {
        query = { projectId: ObjectId.createFromHexString(data.projectId), lastUpdatedDate: { "$lte": new Date().toISOString() } };
    }

    try {
        const db = await client.db("AGPTRIAL");
        const MDPEPipes = db.collection('MDPEPipe');

        let records = await MDPEPipes.aggregate([
            { "$match": query },
            { $group: { _id: null, submittedPipes: { $push: "$$ROOT" } } },
            { $unwind: "$submittedPipes" },
            {
                "$lookup": {
                    "from": "MDPECoilStores",
                    "localField": "submittedPipes.Coil Number/Batch Number",
                    "foreignField": "Coil Number/Batch Number",
                    "as": "storePipes"
                }
            },
            {
                $project: {
                    "_id": 0,
                    "submittedPipes": 1,
                    "storePipes": {
                        "$filter": {
                            "input": "$storePipes",
                            "as": "storePipe",
                            "cond": { "$eq": ["$$storePipe.projectId", ObjectId.createFromHexString(data.projectId)] }
                        }
                    }
                }
            }
        ]).toArray();

        if (records.length == 0) {
            callback({ message: "No records found", status: 204 });
            return;
        }

        let matchObj = { "$match": query };
        let sizeAggregateObj1 = {
            "$group": {
                "_id": "$Size (mm)",
                "count": { "$sum": 1 }
            }
        };
        let sizeAggregateObj2 = {
            "$group": {
                "_id": "$Size",
                "count": { "$sum": 1 }
            }
        };

        let tasks = [
            {
                name: 'Couplers',
                collection: 'MDPECoupler',
                sizeAggregateObj: sizeAggregateObj1
            },
            {
                name: 'Tees',
                collection: 'MDPETee',
                sizeAggregateObj: sizeAggregateObj1
            },
            {
                name: 'Valves',
                collection: 'MDPEPEValve',
                sizeAggregateObj: sizeAggregateObj1
            },
            {
                name: 'Regulators',
                collection: 'MDPEServiceRegulator',
                sizeAggregateObj: sizeAggregateObj1
            },
            {
                name: 'MRS',
                collection: 'MDPEIMSMRS',
                sizeAggregateObj: sizeAggregateObj2
            },
            {
                name: 'DRS',
                collection: 'MDPEDRS',
                sizeAggregateObj: sizeAggregateObj1
            },
            {
                name: 'Commercial Meters',
                collection: 'MDPECommercialMeters',
                sizeAggregateObj: sizeAggregateObj2
            }
        ];

        let fittingPromises = tasks.map(task => {
            return (async function() {
                try {
                    let projection = {
                        "$project": {
                            "fitting": task.name,
                            "size": "$_id",
                            "qty": "$count",
                            "_id": 0
                        }
                    };
                    let results = await client.db("AGPTRIAL").collection(task.collection).aggregate([matchObj, task.sizeAggregateObj, projection]).toArray();
                    return results.length ? results : [];
                } catch (err) {
                    console.error(`Error fetching ${task.name}:`, err);
                    return [];
                }
            })();
        });

        let fittingResults = await Promise.all(fittingPromises);

        fittings = fittingResults.flat();

        resultObj["mdpePipes"] = records;
        resultObj["fittings"] = fittings;
        resultObj["status"] = 200;
        callback(resultObj);
    } catch (err) {
        console.error("Error fetching PE reports data:", err);
        callback({ message: "Error fetching data", status: 500 });
    }
}







async function fetchMDPERemarks(data, callback) {
    let query = {};
    if (data.fromdate && data.todate) {
        let fromdate = new Date(parseInt(data.fromdate)).toISOString();
        let todate = new Date(parseInt(data.todate)).toISOString();
        query.projectId = ObjectId.createFromHexString(data.projectId);
        query.lastUpdatedDate = { "$gt": fromdate, "$lte": todate };
    } else {
        query = { projectId: ObjectId.createFromHexString(data.projectId), lastUpdatedDate: { "$lte": new Date().toISOString() } };
    }

    try {
        const db = client.db("AGPTRIAL");
        const MDPEdailyComments = db.collection('MDPEDailyCommentsOptional');

        let remarks = await MDPEdailyComments.find(query).toArray();
        callback(remarks.length ? remarks : []);
    } catch (err) {
        console.error("Error fetching MDPE remarks:", err);
        callback([]);
    }
}
// function fetchElectroFusionReportsData(data, callback) {
//     var query = {};
//     var projectId = data.taskid?data.taskid:data.projectId;
//     query.projectId = ObjectID(projectId)
//     query.isDeleted = false;
//     if (data.fromdate && data.todate) {
//         var fromdate = parseInt(data.fromdate);
//         var todate = parseInt(data.todate);
//         fromdate = new Date(fromdate);
//         fromdate = fromdate.toISOString();

//         todate = new Date(todate);
//         todate = todate.toISOString();

//         query.submittedTime = { $gte: fromdate, $lte: todate };
//     }
//     else {
//         query = { "projectId": ObjectID(projectId), "lastUpdatedDate": { "$lte": new Date().toISOString() } };

//     }
//     let projection = {};
//     projection = {
//     	"Location":1,
//         "Pipe OD":1,
//         "Make":1,
//         "Batch No/Lot No":1,
//         "Joint No":1,
//         "Heating time (sec)":1,
//         "Cooling time (min)":1,
//         "Electro Fusion Join Number":1
//     };
//     var electrofusionDataArray = [];
//     //service regulator, PE valve, transition fitting, end cap, saddle, tee, Coupler, reducer, elbow 
//     async.parallel([
//         function fetchServiceRegulators(cb) {
//             MDPEServiceRegs.find(query,projection,function(err,serviceRegs){
//                 if(err){
//                     cb(err);
//                 } else{
//                     electrofusionDataArray = electrofusionDataArray.concat(serviceRegs);
//                     cb();
//                 }
//             });
//         },
//         function fetchPEValves(cb) {
//             MDPEValve.find(query,projection,function(err,peValves){
//                 if(err){
                    
//                     cb(err);
//                 } else{
//                     electrofusionDataArray = electrofusionDataArray.concat(peValves);
//                     cb();
//                 }
//             });
//         },
//         function fetchTransitionFittings(cb) {
//             MDPETransitionFitting.find(query,projection,function(err,transitionFittings){
//                 if(err){
                    
//                     cb(err);
//                 } else{
//                     electrofusionDataArray = electrofusionDataArray.concat(transitionFittings);
//                     cb();
//                 }
//             });
//         },
//         function fetchEndCaps(cb) {
//             MDPECap.find(query,projection,function(err,endCaps){
//                 if(err){
                    
//                     cb(err);
//                 } else{
//                     electrofusionDataArray = electrofusionDataArray.concat(endCaps);
//                     cb();
//                 }
//             });
//         },
//         function fetchSaddles(cb) {
//             MDPESaddle.find(query,projection,function(err,saddles){
//                 if(err){
                    
//                     cb(err);
//                 } else{
//                     electrofusionDataArray = electrofusionDataArray.concat(saddles);
//                     cb();
//                 }
//             });
//         },
//         function fetchTees(cb) {
//             MDPETee.find(query,projection,function(err,tees){
//                 if(err){
                    
//                     cb(err);
//                 } else{
//                     electrofusionDataArray = electrofusionDataArray.concat(tees);
//                     cb();
//                 }
//             });
//         },
//         function fetchCouplers(cb) {
//             MDPECouplers.find(query,projection,function(err,couplers){
//                 if(err){
                    
//                     cb(err);
//                 } else{
//                     electrofusionDataArray = electrofusionDataArray.concat(couplers);
//                     cb();
//                 }
//             });
//         },
//         function fetchReducers(cb) {
//             MDPEReducer.find(query,projection,function(err,reducers){
//                 if(err){
                    
//                     cb(err);
//                 } else{
//                     electrofusionDataArray = electrofusionDataArray.concat(reducers);
//                     cb();
//                 }
//             });
//         },
//         function fetchElbows(cb) {
//             MDPEElbow.find(query,projection,function(err,elbows){
//                 if(err){
                    
//                     cb(err);
//                 } else{
//                     electrofusionDataArray = electrofusionDataArray.concat(elbows);
//                     cb();
//                 }
//             });
//         },
//     ], function (err1) {
//         if (err1) {
//             callback(commonFun.errorCallback)
//         }
//         else if (electrofusionDataArray.length == 0) {
//             callback({ "message": "No records found", status: 204 });
//         }
//         else {
//             callback(electrofusionDataArray);
//         }
//     })  
    
// }



async function fetchElectroFusionReportsData(data, callback) {
    try {
        const db = await client.db("AGPTRIAL");
        const projectId = data.taskid ? data.taskid : data.projectId;
        let query = {
            $or: [
                { "projectId": ObjectId.createFromHexString(projectId) },
                { "projectId": projectId }
            ],
            isDeleted: false
        };

        if (data.fromdate && data.todate) {
            const fromdate = new Date(parseInt(data.fromdate)).toISOString();
            const todate = new Date(parseInt(data.todate)).toISOString();
            query.submittedTime = { $gte: fromdate, $lte: todate };
        } else {
            query.lastUpdatedDate = { "$lte": new Date().toISOString() };
        }

        const projection = {
            "Location": 1,
            "Pipe OD": 1,
            "Make": 1,
            "Batch No/Lot No": 1,
            "Joint No": 1,
            "Heating time (sec)": 1,
            "Cooling time (min)": 1,
            "Electro Fusion Join Number": 1
        };

        const collections = [
            'MDPEServiceRegulator',
            'MDPEPEValve',
            'MDPETransitionFitting',
            'MDPEEndCap',
            'MDPESaddle',
            'MDPETee',
            'MDPECoupler',
            'MDPEReducer',
            'MDPEElbow'
        ];

        let electrofusionDataArray = [];

        const fetchDataFromCollection = async (collectionName) => {
            const collection = db.collection(collectionName);
            const data = await collection.find(query, { projection }).toArray();
            electrofusionDataArray = electrofusionDataArray.concat(data);
        };

        const promises = collections.map(fetchDataFromCollection);

        await Promise.all(promises);

        if (electrofusionDataArray.length === 0) {
            callback({ message: "No records found", status: 204 });
        } else {
            callback(electrofusionDataArray);
        }

    } catch (err) {
        console.error("Error fetching Electro Fusion Reports Data:", err);
        callback({ message: "Error fetching data", status: 500 });
    }
}


function dashboardLengthQuery(projectName, lengthWidget) {
    return [
        {
            $match: {
                "projectName": projectName
            }
        },
        {
            $facet: {
                "total": [
                    {
                        $group: {
                            _id: null,
                            count: { $sum: 1 },
                            length: {
                                $sum: {
                                    $toDecimal: "$" + lengthWidget
                                }
                            }
                        }
                    },
                    {
                        $project: {
                            count: {
                                $concat: [
                                    {
                                        $toString: "$count",
                                    },
                                    " (",
                                    {
                                        $toString: {
                                            $divide: [
                                                {
                                                    $toInt: {
                                                        $multiply: ["$length", 100]
                                                    }
                                                },
                                                100
                                            ]
                                        }
                                    },
                                    " m)"
                                ]
                            }
                        }
                    }
                ],
                "approved": [
                    {
                        $match: {
                            "QA/QC Status": "QC Approved"
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            count: { $sum: 1 },
                            length: {
                                $sum: {
                                    $toDecimal: "$" + lengthWidget
                                }
                            }
                        }
                    },
                    {
                        $project: {
                            count: {
                                $concat: [
                                    {
                                        $toString: "$count",
                                    },
                                    " (",
                                    {
                                        $toString: {
                                            $divide: [
                                                {
                                                    $toInt: {
                                                        $multiply: ["$length", 100]
                                                    }
                                                },
                                                100
                                            ]
                                        }
                                    },
                                    " m)"
                                ]
                            }
                        }
                    }
                ],
                "re_validated": [
                    {
                        $match: {
                            "QA/QC Status": "QC Revalidated"
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            count: { $sum: 1 },
                            length: {
                                $sum: {
                                    $toDecimal: "$" + lengthWidget
                                }
                            }
                        }
                    },
                    {
                        $project: {
                            count: {
                                $concat: [
                                    {
                                        $toString: "$count",
                                    },
                                    " (",
                                    {
                                        $toString: {
                                            $divide: [
                                                {
                                                    $toInt: {
                                                        $multiply: ["$length", 100]
                                                    }
                                                },
                                                100
                                            ]
                                        }
                                    },
                                    " m)"
                                ]
                            }
                        }
                    }
                ],
                "rejected": [
                    {
                        $match: {
                            "QA/QC Status": "QC Rejected"
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            count: { $sum: 1 },
                            length: {
                                $sum: {
                                    $toDecimal: "$" + lengthWidget
                                }
                            }
                        }
                    },
                    {
                        $project: {
                            count: {
                                $concat: [
                                    {
                                        $toString: "$count",
                                    },
                                    " (",
                                    {
                                        $toString: {
                                            $divide: [
                                                {
                                                    $toInt: {
                                                        $multiply: ["$length", 100]
                                                    }
                                                },
                                                100
                                            ]
                                        }
                                    },
                                    " m)"
                                ]
                            }
                        }
                    }
                ],
                "pending": [
                    {
                        $match: {
                            "QA/QC Status": "QC Pending"
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            count: { $sum: 1 },
                            length: {
                                $sum: {
                                    $toDecimal: "$" + lengthWidget
                                }
                            }
                        }
                    },
                    {
                        $project: {
                            count: {
                                $concat: [
                                    {
                                        $toString: "$count",
                                    },
                                    " (",
                                    {
                                        $toString: {
                                            $divide: [
                                                {
                                                    $toInt: {
                                                        $multiply: ["$length", 100]
                                                    }
                                                },
                                                100
                                            ]
                                        }
                                    },
                                    " m)"
                                ]
                            }
                        }
                    }
                ],
            }
        },
        {
            $project: {
                "TOTAL COUNT": {
                    $cond: {
                        if: { $size: "$total" },
                        then: "$total.count",
                        else: ["0 (0 m)"]
                    }
                },
                "APPROVED": {
                    $cond: {
                        if: { $size: "$approved" },
                        then: "$approved.count",
                        else: ["0 (0 m)"]
                    }
                },
                "REVALIDATED": {
                    $cond: {
                        if: { $size: "$re_validated" },
                        then: "$re_validated.count",
                        else: ["0 (0 m)"]
                    }
                },
                "REJECTED": {
                    $cond: {
                        if: { $size: "$rejected" },
                        then: "$rejected.count",
                        else: ["0 (0 m)"]
                    }
                },
                "PENDING": {
                    $cond: {
                        if: { $size: "$pending" },
                        then: "$pending.count",
                        else: ["0 (0 m)"]
                    }
                },
            }
        }
    ]
}


async function downloadIndividualProject(req, workbook,callback) {
    try {
        let query;
        if (!req.projectId) {
            req.projectName = 'Unassigned Data';
            query = req.departmentId === 'All'
                ? { projectId: null, "isDeleted": false }
                : { projectId: null, "isDeleted": false, departmentId: ObjectId.createFromHexString(req.departmentId) };
        } else {
            const projectId = req.projectId;
            query = req.departmentId === 'All'
                ? { projectId: projectId, "isDeleted": false }
                : { projectId: projectId, "isDeleted": false, departmentId: ObjectId.createFromHexString(req.departmentId) };
        }

        // Fetch collection name
        const collectionName = await commonFunction.fetchAssetStore(req.formId);
        if (collectionName.message) {
            return collectionName;
        }
        // Fetch store data
        const storeData = await client.db("AGPTRIAL").collection(collectionName).find(query,{projection: {
            'vendorId': 0, 'lastConsumedDate': 0, '_id': 0, 'createdDateTime': 0, 'storeUser': 0,
            'formId': 0, 'departmentId': 0, '__v': 0, 'projectId': 0,  'assignedDate': 0,
            'formName': 0, 'isDeleted': 0,  'Remarks': 0, 'isSplit': 0, 'Stringing': 0,
            'displayName': 0, 'equipmentType': 0, 'lastUpdatedDate': 0, 'submittedTime': 0,
            'submittedBy': 0, 'pipeReference': 0, 'downstreamWeld': 0, 'upstreamWeld': 0,
            'geoData': 0, 'uniqueId': 0, 'serverUniqueId': 0, 'status': 0, 'lastUpdatedBy': 0,
            'Stringing Date': 0, 'QA/QC Status': 0
            // ,'Asset Id': 0,'Status': 0,
        }}).toArray();

        if (storeData.length === 0) {
            return callback({ message: "No data found", status: 204 });
        }

        const headingColumns = Object.keys(storeData[0]);
        const sheetName = req.projectId ? req.shortName : 'Unassigned Data';
        const sheet = workbook.createSheet(sheetName, headingColumns.length + 5, storeData.length + 35);

        let row = 1;

        // Set up the sheet headers
        sheet.merge({ col: 1, row: row }, { col: 7, row: row });
        sheet.set(1, row, req.projectName);
        sheet.font(1, row, { name: 'Calibri', sz: '14', family: '3', scheme: '-', bold: true });
        sheet.align(1, row, 'center');

        row++;

        headingColumns.forEach((heading, index) => {
            sheet.set(index + 1, row, heading);
            sheet.width(index + 1, 17);
            sheet.font(index + 1, row, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: true });
        });

        row++;

        // Fill the sheet with data
        storeData.forEach((record) => {
            headingColumns.forEach((heading, index) => {
                sheet.set(index + 1, row, record[heading]);
            });
            row++;
        });
        callback(workbook);

    } catch (error) {
        console.error('Error in downloadIndividualProject:', error);
        callback('Internal Server Error');
    }
}



module.exports = {
    fetchPEReportsData: fetchPEReportsData,
    fetchMDPERemarks: fetchMDPERemarks,
    fetchMDPEProgressData:fetchMDPEProgressData,
    fetchDPTReportsData: fetchDPTReportsData,
    fetchLevelAndDGPSData:fetchLevelAndDGPSData,
    fetchProgressData: fetchProgressData,
    fetchPipeData: fetchPipeData,
    fetchWeldersData: fetchWeldersData,
    fetchReportsData: fetchReportsData,
    fetchReportNumber: fetchReportNumber,
    fetchActivityProgress: fetchActivityProgress,
    dateRangeCalculation: dateRangeCalculation,
    getDaysDifference: getDaysDifference,
    fetchPipeSize: fetchPipeSize,
    fetchElectroFusionReportsData: fetchElectroFusionReportsData,
    fetchWeldingData:fetchWeldingData,
    dashboardLengthQuery:dashboardLengthQuery,
    downloadIndividualProject,downloadIndividualProject
}