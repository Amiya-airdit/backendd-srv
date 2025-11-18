var commonFunc=require("../CommonFunction/commonFunction");
var pipebook = require("../pdf/pipebook/pipebook");
var rowClearAndGrading = require("../pdf/rowClearingAndGrading/rowClearingAndGrading");
var lowering = require("../pdf/lowering/loweringPdfGenereation");
var stringing = require("../pdf/stringing/stringingPdf");
var trenching = require("../pdf/trenching/trenchingPdf");
var mainlineWelding = require('../pdf/mainLineWelding/mainLineWeldingPdfGenereation');
var radiography = require('../pdf/radiography/radiographyPdf');
var ultrasonic = require('../pdf/ultrasonic/ultrasonicpdf');
var coating = require('../pdf/coating/coatingPDFGeneration');
var dailyProgress = require('../pdf/DailyProgress/dailyProgressPdfGeneration');
var dailyProgressMDPE = require('../pdf/DailyProgressMDPE/dailyProgressMDPEPdfGeneration');
var hydrotest = require('../pdf/hydrotest/hydrotestPdfGeneration');
var restoration = require('../pdf/restoration/restorationPdfGeneration');
var weldingPerformance = require('../pdf/WelderPerformance/welderPerformancePDF');
var crossingTest = require('../pdf/crossingsTest/crossingsPDF');
var backFillingTest = require('../pdf/backfilling/backfillingPDFGeneration');
var peLayingReport = require('../pdf/peLayout/peLayoutPDFGeneration');
var dyePenetrationTest = require('../pdf/dyePenetration/dyePenetrationTest');
var levelAndDGPS = require('../pdf/levelAndGPS/levelAndGPS')
var commonPdfFunctions = require('../pdf/commonPdfFunctions');
var QCDashboard = require('../pdf/QCDashboard/QCDashboardPdfGeneration');
var electroFusionTest = require('../pdf/electrofusion/electro-fusionTest');

async function generatePdf(req, callback) {
    var projectName = req?.taskName || req?.projectName;
    projectName = projectName.replace(/\//g, '').replace(/,/g, '').replace(/”/g, '');
    req.taskName = projectName;
    switch (req.formid) {
        case "PipeBook": {
            req.projectId = req.taskid;
            pipebook.generatePipebookPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.RowCleaningandGrading.formId: {            
            console.log(new Date().toISOString(),"first fn"); 
            rowClearAndGrading.generateRowClearAndGradingPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.Lowering.formId: {
            //lowering
            lowering.generateLoweringPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.Stringing.formId: {
            //stringing
            stringing.generateStringingPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.Trenching.formId: {
            //trenching
            trenching.generateTrenchingPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.Welding.formId: {
            // mainline welding
            // req.projectId = req.taskid;
            mainlineWelding.generateMainlineWeldingPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.Radiography.formId: {
            radiography.generateRadiographyPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.Ultrasonic.formId: {
            ultrasonic.generateUltrasonicPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.Coating.formId: {
            coating.generateCoatingPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.dailyProgress.formId: {
            dailyProgress.generateDailyProgressPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.mdpeForms.dailyProgress.formId: {
            dailyProgressMDPE.generateDailyProgressPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.Hydrotest.formId: {
            hydrotest.generateHydrotestPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.RestorationandMarker.formId: {
            restoration.generateRestorationPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.WelderPerformanceReport.formId: {
            weldingPerformance.generateWelderPerformPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.Crossings.formId: {
            crossingTest.generateCrossingsPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.Backfilling.formId: {
            backFillingTest.generateBackFillingPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.PELayingReport.formId: {
            peLayingReport.generatingPELayoutPDF(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.DPT.formId: {
            dyePenetrationTest.generateDPTPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        //level and dgps report
        case commonFunc.levelAndDGPS.formId: {
            req.projectId = req.taskid;
            levelAndDGPS.generateLevelAndDGPSPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.steelDashboardReport.formId: {
            QCDashboard.generateQCDasboardPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.mdpeForms.mdpeDashboardReport.formId: {
            QCDashboard.generateQCDasboardPdf(req, function (rslt) {
                callback(rslt);
            })
            break;
        }
        case commonFunc.forms.electroFusionReport.formId : {
            electroFusionTest.generateElectroFusionPdf(req,function(rslt) {
                callback(rslt);
            })
            break;
        }
        default: {
            callback({ message: commonFunc.messages.pdfReportNG, status: commonFunc.statusCodes.successStatusCode });
            break;
        }
    }
};

module.exports={
    generatePdf:generatePdf
}