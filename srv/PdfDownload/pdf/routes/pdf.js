var express = require('express');
var router = express.Router();
var pdf = require('../pdf');
// var pdf = require('../pdf-with-2-columns');
var pipebookConstants = require("../pipebook/pipebookConstants");
var pipebook = require("../pipebook/pipebook");
var rowClearAndGrading = require("../rowClearingAndGrading/rowClearingAndGrading");
var lowering = require("../lowering/loweringPdfGenereation");
var stringing = require("../stringing/stringingPdf");
var trenching = require("../trenching/trenchingPdf");
var path = require('path');
var fs = require('fs');
var commonPdfFunctions = require('../commonPdfFunctions');
var commonFunc  = require('../../Common/commonFunction');
var mainlineWelding = require('../mainLineWelding/mainLineWeldingPdfGenereation');
var radiography = require('../radiography/radiographyPdf');
var ultrasonic = require('../ultrasonic/ultrasonicpdf');
var coating = require('../coating/coatingPDFGeneration');
var dailyProgress = require('../DailyProgress/dailyProgressPdfGeneration');
var dailyProgressMDPE = require('../DailyProgressMDPE/dailyProgressMDPEPdfGeneration');
var hydrotest = require('../hydrotest/hydrotestPdfGeneration');
var restoration = require('../restoration/restorationPdfGeneration');
var weldingPerformance = require('../WelderPerformance/welderPerformancePDF');
var crossingTest = require('../crossingsTest/crossingsPDF');
var backFillingTest = require('../backfilling/backfillingPDFGeneration');
var peLayingReport = require('../peLayout/peLayoutPDFGeneration');
var dyePenetrationTest = require('../dyePenetration/dyePenetrationTest');
var levelAndDGPS = require('../levelAndGPS/levelAndGPS')
var QCDashboard = require('../QCDashboard/QCDashboardPdfGeneration');
var electrofusionTest = require('../electrofusion/electro-fusionTest');

var async = require('async');

var ObjectID = require("bson-objectid");


router.post('/generatePdf',function(req,res,next){
    console.log("here")
    var projectName = req.body.taskName;
    projectName = projectName.replace(/\//g,'').replace(/,/g,'');
    req.body.taskName = projectName;
    console.log(req.body.formid)
    switch(req.body.formid) {
            //pipebook
        case pipebookConstants.formId: {
            req.body.projectId = req.body.taskid;
            pipebook.generatePipebookPdf(req.body,function(rslt){
               res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.RowCleaningandGrading.formId: {
            //row clearing
            rowClearAndGrading.generateRowClearAndGradingPdf(req.body,function(rslt){                
                    res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.Lowering.formId: {
            //lowering
            lowering.generateLoweringPdf(req.body,function(rslt){
                res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.Stringing.formId: {
            //stringing
            stringing.generateStringingPdf(req.body,function(rslt){
                res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.Trenching.formId: {
            //trenching
            trenching.generateTrenchingPdf(req.body,function(rslt){
                res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.Welding.formId : {
            // mainline welding
            // req.body.projectId = req.body.taskid;
            mainlineWelding.generateMainlineWeldingPdf(req.body,function(rslt) {
                res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.Radiography.formId : {
            radiography.generateRadiographyPdf(req.body,function(rslt) {
                res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.Ultrasonic.formId : {
            ultrasonic.generateUltrasonicPdf(req.body,function(rslt) {
                res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.Coating.formId : {
            coating.generateCoatingPdf(req.body,function(rslt) {
                res.json(rslt);
            })
            break;
        }        
        case commonFunc.forms.dailyProgress.formId : {
            dailyProgress.generateDailyProgressPdf(req.body,function(rslt) {
                res.json(rslt);
            })
            break;
        }
        case commonFunc.mdpeForms.dailyProgress.formId : {
            dailyProgressMDPE.generateDailyProgressPdf(req.body,function(rslt) {
                res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.Hydrotest.formId : {
            hydrotest.generateHydrotestPdf(req.body,function(rslt) {
                res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.RestorationandMarker.formId : {
            restoration.generateRestorationPdf(req.body,function(rslt) {
                res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.WelderPerformanceReport.formId : {
            weldingPerformance.generateWelderPerformPdf(req.body,function(rslt) {
                res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.Crossings.formId : {
            crossingTest.generateCrossingsPdf(req.body,function(rslt) {
                res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.Backfilling.formId : {
            backFillingTest.generateBackFillingPdf(req.body,function(rslt) {
                res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.PELayingReport.formId : {
            peLayingReport.generatingPELayoutPDF(req.body,function(rslt) {
                res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.DPT.formId : {
            dyePenetrationTest.generateDPTPdf(req.body,function(rslt) {
                res.json(rslt);
            })
            break;
        }
        //level and dgps report
        case commonFunc.levelAndDGPS.formId: {
            req.body.projectId = req.body.taskid;
            levelAndDGPS.generateLevelAndDGPSPdf(req.body,function(rslt){
               res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.steelDashboardReport.formId : {
            QCDashboard.generateQCDasboardPdf(req.body,function(rslt) {
                res.json(rslt);
            })
            break;
        }
        case commonFunc.mdpeForms.mdpeDashboardReport.formId : {
            QCDashboard.generateQCDasboardPdf(req.body,function(rslt) {
                res.json(rslt);
            })
            break;
        }
        case commonFunc.forms.electroFusionReport.formId : {
            electrofusionTest.generateElectroFusionPdf(req.body,function(rslt) {
                res.json(rslt);
            })
            break;
        }
        default : {
            // pdf.generate(req.body,function(rslt){
            //     res.json(rslt);
            // })
            res.json({message:commonFunc.messages.pdfReportNG,status:commonFunc.statusCodes.successStatusCode});
            break;
        }
    }


    // assignmentId : "5cf8bb48ff4de24cde43d5d3"
    // assignmentName: "WorkAssignment2"
    // columns: "all"
    // formName: "T3Form$"
    // formid: "2ba3fc220000000000000000"
    // placeOfRecord: "Tasks"
    // records: ["5cf91cdde6de8a0af2fafe60", "5cfa1011e6de8a0af2fafede", "5cfa124fe6de8a0af2fafee3"]
    // taskid: "5cf8ba3aff4de24cde43d5c2"
    // type: "download"
    // user: [null]
    // username: "T2-venki"


    // columns: "all"
    // formName: "T3Form$"
    // formid: "2ba3fc220000000000000000"
    // fromdate: "2019-02-28T18:30:00.000Z"
    // placeOfRecord: "Forms"
    // records: ["5cf90c65e6de8a0af2fafe54", "5cf90c81e6de8a0af2fafe55", "5cf90d24e6de8a0af2fafe58"]
    // todate: "2019-07-11T09:01:20.000Z"
    // type: "download"
    // user: ["checkuserName", "1330sad"]
    // username: "T2-venki"

    
    // assignmentId: "5d2b3379b4916f6f69e7fb64"
    // assignmentName: "test assign"
    // columns: ["Id_2880879266", "Id_2630663760", "Id_1254899553", "Id_9923832301", "Id_3208040327"]
    // formName: "test form"
    // formid: "f0cc617e0000000000000000"
    // placeOfRecord: "Tasks"
    // records: ["599f07c1448cac38525836b7", "5d2b35c9b4916f6f69e7fbbc", "5d2b35dab4916f6f69e7fbc1",…]
    // status: "all"
    // taskid: "5d2b312db4916f6f69e7fb1b"
    // type: "download"
    // user: [null]
    // username: "testd"
});

router.get('/filedownload/:fileId', function(req,res,next) {
    commonPdfFunctions.download(req.params.fileId,res);
});





router.get('/downloadFile/:formid/:fromdate/:todate/:taskid', function(req,res,next){

    req.params.columns ="all";
    req.params.records ="All";
    req.params.placeOfRecord ="Tasks";
    req.params.assignmentId ="";
    req.params.status ="all";
    req.params.type = "download";
    switch(req.params.formid) {
        //pipebook
    case pipebookConstants.formId: {
        pipebook.generatePipebookPdf(req.params,function(rslt){
           // commonPdfFunctions.download(rslt,res);
           if(rslt.status==204|| rslt.status==500){
            res.status(204).json(rslt);

        }
        else {
            commonPdfFunctions.download(rslt,res);
        }

         //  res.json(rslt);
        })
        break;
    }
    case commonFunc.forms.RowCleaningandGrading.formId: {
        //row clearing
        rowClearAndGrading.generateRowClearAndGradingPdf(req.params,function(rslt){  
           // commonPdfFunctions.download(rslt,res);
           if(rslt.status==204|| rslt.status==500){
          //  res.json(rslt);
          res.status(204).json(rslt);


        }
        else {
            commonPdfFunctions.download(rslt,res);
        }

               // res.json(rslt);
        })
        break;
    }
    case commonFunc.forms.Lowering.formId: {
        //lowering
        lowering.generateLoweringPdf(req.params,function(rslt){
         //   commonPdfFunctions.download(rslt,res);
         if(rslt.status==204|| rslt.status==500){
          //  res.json(rslt);
          res.status(204).json(rslt);

        }
        else {
            commonPdfFunctions.download(rslt,res);
        }

            
                // res.json(rslt);
        })
        break;
    }
    case commonFunc.forms.Stringing.formId: {
        //stringing
        stringing.generateStringingPdf(req.params,function(rslt){
            if(rslt.status==204|| rslt.status==500){
                res.json(rslt);

            }
            else {
                commonPdfFunctions.download(rslt,res);
            }

            
             //    res.json(rslt);
           
        })
        break;
    }
    case commonFunc.forms.Trenching.formId: {
        //trenching
        trenching.generateTrenchingPdf(req.params,function(rslt){
         //   commonPdfFunctions.download(rslt,res);
         if(rslt.status==204|| rslt.status==500){
            res.json(rslt);

        }
        else {
            commonPdfFunctions.download(rslt,res);
        }

            
              //   res.json(rslt);
             
        })
        break;
    }
    case commonFunc.forms.Welding.formId : {
      //  req.body.projectId = req.body.taskid;

        mainlineWelding.generateMainlineWeldingPdf(req.params,function(rslt) {
           // res.json(rslt);
           if(rslt.status==204|| rslt.status==500){
            res.json(rslt);

        }
        else {
            commonPdfFunctions.download(rslt,res);
        }
        })
        break;
    }
    default : {
        pdf.generate(req.params,function(rslt){
          //  commonPdfFunctions.download(rslt,res);
          if(rslt.status==204|| rslt.status==500){
            res.json(rslt);

        }
        else {
            commonPdfFunctions.download(rslt,res);
        }

           
                // res.json(rslt);
             
        })
        break;
    }
}


    
})





module.exports = router;