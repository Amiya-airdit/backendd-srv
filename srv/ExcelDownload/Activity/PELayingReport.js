var async = require('async');
var excelConstants = require('../MainFiles/excelConstants');
var commonFun = require('../MainFiles/form');
var dateRange;


var generateReport = function(workbook,data, projectDetails, callback) {
    excelConstants.fetchPEReportsData(data, "PELayingReport", function(resultData) {
        if(resultData.status == 200) {
            let excelData = resultData.mdpePipes;
            let fittings = resultData.fittings;
            if(Array.isArray(excelData) && excelData.length) {
                data['reportName'] = commonFun.reportNames.peLaying;
                data['formid'] = commonFun.forms.PELayingReport.formId;
                excelConstants.fetchMDPERemarks(data, function(mdpeRemarks) {
                    mdpeRemarks = JSON.parse(JSON.stringify(mdpeRemarks));
                    excelConstants.fetchReportNumber(data, function(reportNo) {
                        dateRange = excelConstants.dateRangeCalculation(data);

                    if(dateRange.reportNo)
                        reportNo = "";
                        // Create a new worksheet with 10 columns and 12 rows
                    var sheet = workbook.createSheet('PE Laying Report', 20, mdpeRemarks.length+excelData.length+fittings.length+25);
                    // Fill some data
                    sheet.set(1, 1, '');
                    sheet.set(2, 1, '');
                    sheet.set(3, 1, '');
                    sheet.merge({col:4,row:1},{col:16,row:1});
                
                    sheet.font(4, 1, {name:'Calibri',sz:'20',family:'3',scheme:'-',bold:'true'});
                    sheet.set(4, 1, 'PE Laying REPORT');

                    sheet.align(4, 1, 'center');
                    sheet.valign(4, 1, 'center');
                    count = 1;
                    sheet.height(1, 60);
                
                    sheet.set(17, 1, '');
                    sheet.set(18, 1, '');
                    sheet.set(19, 1, '');
                    sheet.set(20, 1, '');
                                

                    let labels1 = ['Coil No', 'AREA\n(City / Town / Village/Site Location / Landmark)', 'Asset ID', 'HDD\n (m)','Moiling \n(m)', 'Open Cut\n(m)', 'PIPE DIA.', ' ', ' ', ' ', ' ',' ', ' ', 'Top Cover', 'Warning Mat Length', 'FULL ROUND RCC \nHUME PIPE USED \n(m)', 'HALF ROUND RCC HUME PIPE / TILES / PRECAST USED (m)', 'Cleaning & Flushing Date', 'Nitrogen purging & commisoning date','Remarks'];
                    let labels2 = [' ',' ',' ',' ','20 MM', '32 MM',	'63 MM', '90 MM', '125 MM', '160 MM','Total'];
                    let projectInfo = ['Project', 'GA', 'Report No.:', 'Charge Area:', 'Report Generated Date:', 'City/Town/Village:', 'Site Location/Landmark:', 'Name of Contractor', 'WO No.'];
                    //recordIds = ['Id_7664913491', 'Id_2735501675','Id_5691767824','Id_2301686949','Id_8453023560','Id_5238180658','Id_9825157255','Id_6845727228'];
                    let pmc = projectDetails.pmcno || " ";
                    let contractor = projectDetails.contractorno|| " ";
                    let client = projectDetails.clientno|| " ";
                    var today = new Date();
                    var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
                    // sheet.font(1, 8, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                    sheet.merge({col:1,row:2},{col:20,row:2});
                    // Project Details
                    sheet.merge({col:1,row:3},{col:2,row:3});
                    sheet.set(1, 3, projectInfo[0]);
                    sheet.font(1, 3, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

                    sheet.merge({col:3,row:3},{col:20,row:3});
                    sheet.set(3, 3, projectDetails.name);

                    sheet.merge({col:1,row:4},{col:2,row:4});
                    sheet.set(1, 4, projectInfo[1]);
                    sheet.font(1, 4, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                    sheet.merge({col:3,row:4},{col:13,row:4});
                    sheet.set(3, 4, projectDetails.GA);
                    sheet.merge({col:14,row:4},{col:15,row:4});
                    sheet.set(14, 4, dateRange.reportNo?'':projectInfo[2]);
                    sheet.font(14, 4, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                    sheet.merge({col:16,row:4},{col:20,row:4});        
                    sheet.set(16, 4, dateRange.reportNo?'':reportNo);

                    sheet.merge({col:1,row:5},{col:2,row:5});
                    sheet.set(1, 5, projectInfo[3]);
                    sheet.font(1, 5, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                    sheet.merge({col:3,row:5},{col:13,row:5});
                    sheet.set(3, 5, projectDetails.chargearea);
                    sheet.merge({col:14,row:5},{col:15,row:5});
                    sheet.set(14, 5, projectInfo[4]);
                    sheet.font(14, 5, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                    sheet.merge({col:16,row:5},{col:20,row:5});
                    sheet.set(16, 5, date);

                    sheet.merge({col:1,row:6},{col:2,row:6});
                    sheet.set(1, 6, projectInfo[7]);
                    sheet.font(1, 6, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                    sheet.merge({col:3,row:6},{col:13,row:6});
                    sheet.set(3, 6, contractor[0].name || " ");
                    sheet.merge({col:14,row:6},{col:15,row:6});
                    sheet.set(14, 6, projectInfo[8]);
                    sheet.font(14, 6, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                    sheet.merge({col:16,row:6},{col:20,row:6});
                    sheet.set(16, 6, projectDetails.ponumber);

                    sheet.merge({col:1,row:7},{col:20,row:7});
                    sheet.set(1, 7, '');

                    async.forEachSeries(labels1, function(label, nextLabel) {
                        sheet.font(count, 8, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                        sheet.wrap(count, 8, 'true');
                        sheet.font(count, 9, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                        sheet.wrap(count, 9, 'true');
                        sheet.width(count, 20);
                        sheet.height(8, 40);
                        sheet.height(9, 30);
                        sheet.align(count, 8, 'center');
                        sheet.align(count, 9, 'center');
                        sheet.valign(count, 8, 'center')
                        sheet.valign(count, 9, 'center')
                        count++;
                        nextLabel();
                    }, function(err1) {
                        //Headers line 1
                        sheet.merge({col:1,row:8},{col:1,row:9});
                        sheet.set(1, 8, labels1[0]);

                        sheet.merge({col:2,row:8},{col:2,row:9});
                        sheet.set(2, 8, labels1[1]);

                        sheet.merge({col:3,row:8},{col:3,row:9});
                        sheet.set(3, 8, labels1[2]);
                        
                        sheet.merge({col:4,row:8},{col:4,row:9});
                        sheet.set(4, 8, labels1[3]);

                        sheet.merge({col:5,row:8},{col:5,row:9});
                        sheet.set(5, 8, labels1[4]);

                        sheet.merge({col:6,row:8},{col:6,row:9});
                        sheet.set(6, 8, labels1[5]);
                
                        sheet.merge({col:7,row:8},{col:13,row:8});
                        sheet.set(7, 8, labels1[6]);
                        
                        sheet.merge({col:14,row:8},{col:14,row:9});
                        sheet.set(14, 8, labels1[13]);

                        sheet.merge({col:15,row:8},{col:15,row:9});
                        sheet.set(15, 8, labels1[14]);

                        sheet.merge({col:16,row:8},{col:16,row:9});
                        sheet.set(16, 8, labels1[15]);

                        sheet.merge({col:17,row:8},{col:17,row:9});
                        sheet.set(17, 8, labels1[16]);

                        sheet.merge({col:18,row:8},{col:18,row:9});
                        sheet.set(18, 8, labels1[17]);

                        sheet.merge({col:19,row:8},{col:19,row:9});
                        sheet.set(19, 8, labels1[18]);
                        sheet.merge({col:20,row:8},{col:20,row:9});
                        sheet.set(20, 8, labels1[19]);

                        //Headers line 2
                        
                        sheet.set(7, 9, labels2[4]);
                        sheet.set(8, 9, labels2[5]);
                        sheet.set(9, 9, labels2[6]);
                        sheet.set(10, 9, labels2[7]);
                        sheet.set(11, 9, labels2[8]);
                        sheet.set(12, 9, labels2[9]);
                        sheet.set(13, 9, labels2[10]);

                
                        let rowCount = 10;
                        // let recordCount = 1;
                        var totalHDDValue = 0;
                        var totalMoulingValue = 0;
                        var totalOpenCutValue = 0;
                        var totalFullRound = 0;
                        var totalHalfRound = 0;
                        var totalLayingValue = 0;
                        async.forEachSeries(excelData, function (excelRecord, nextRecord) {

                            let record = excelRecord.submittedPipes;
                            if (record == undefined) {
                                nextRecord();
                            } else {
                                let storePipe = excelRecord.storePipes[0];
                                let twentyMM, thirtytwoMM, sixtythreeMM, ninetyMM, onetwentyfiveMM, onesixtyMM = " ";
                                //HDD
                                if (isNaN(parseFloat(record['HDD Length'])))
                                    record['HDD Length'] = 0;
                                else
                                    record['HDD Length'] = parseFloat(record['HDD Length']);
                                //Mouling
                                if (isNaN(parseFloat(record['Moling Length'])))
                                    record['Moling Length'] = 0;
                                else
                                    record['Moling Length'] = parseFloat(record['Moling Length']);
                                //Open Cut Length
                                if (isNaN(parseFloat(record['Open Cut Length'])))
                                    record['Open Cut Length'] = 0;
                                else
                                    record['Open Cut Length'] = parseFloat(record['Open Cut Length']);
                                //FULL ROUND RCC 
                                if (isNaN(parseFloat(record['Full Round Rcc Hume Pipe Used (In Mtr)/half Round'])))
                                    record['Full Round Rcc Hume Pipe Used (In Mtr)/half Round'] = 0;
                                else
                                    record['Full Round Rcc Hume Pipe Used (In Mtr)/half Round'] = parseFloat(record['Full Round Rcc Hume Pipe Used (In Mtr)/half Round']);
                                //Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)
                                if (isNaN(parseFloat(record['Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)'])))
                                    record['Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)'] = 0;
                                else
                                    record['Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)'] = parseFloat(record['Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)']);
                                // Top Cover
                                if (isNaN(parseFloat(record['Top Cover (Avg in meter)'])))
                                    record['Top Cover (Avg in meter)'] = 0;
                                else
                                    record['Top Cover (Avg in meter)'] = parseFloat(record['Top Cover (Avg in meter)']);
                                // Warmimg mat length
                                if (isNaN(parseFloat(record['Warning Mat Length'])))
                                    record['Warning Mat Length'] = 0;
                                else
                                    record['Warning Mat Length'] = parseFloat(record['Warning Mat Length']);

                                let total = record['HDD Length'] + record['Moling Length'] + record['Open Cut Length'];

                                totalHDDValue = totalHDDValue + record['HDD Length'];
                                totalMoulingValue = totalMoulingValue + record['Moling Length'];
                                totalOpenCutValue = totalOpenCutValue + record['Open Cut Length'];
                                totalFullRound = totalFullRound + record['Full Round Rcc Hume Pipe Used (In Mtr)/half Round'];
                                totalHalfRound = totalHalfRound + record['Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)'];
                                totalLayingValue = totalLayingValue + total;
                                total = total?total.toFixed(2):total;
                                //  switch(record["Diameter (In MM)"]) {
                                switch (record["Diameter (mm)"]) {


                                    case "20 mm":
                                        twentyMM = total;
                                        break;
                                    case "32 mm":
                                        thirtytwoMM = total;
                                        break;
                                    case "63 mm":
                                        sixtythreeMM = total;
                                        break;
                                    case "90 mm":
                                        ninetyMM = total;
                                        break;
                                    case "125 mm":
                                        onetwentyfiveMM = total;
                                        break;
                                    case "160 mm":
                                        onesixtyMM = total;
                                    default:
                                        break;
                                }
                                var flushDate = record['Flushing Cleaning'];
                                if (record['Flushing Cleaning']) {
                                    let today = new Date(record['Flushing Cleaning']);
                                    flushDate = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
                                }
                                var nitroDate = record['Nitro Purging & Commissioning Date'];
                                if (record['Nitro Purging & Commissioning Date']) {
                                    let today = new Date(record['Nitro Purging & Commissioning Date']);
                                    nitroDate = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
                                }

                                // Records
                                sheet.set(1, rowCount, record['Coil Number/Batch Number']);
                                sheet.set(2, rowCount, record['Area (City / Town / Village/site Location / Landmark)']);
                                sheet.set(3, rowCount, storePipe?storePipe["Asset Id"]:"");
                                sheet.set(4, rowCount, record['HDD Length']?record['HDD Length'].toFixed(2):record['HDD Length']);
                                sheet.set(5, rowCount, record['Moling Length']?record['Moling Length'].toFixed(2):record['Moling Length']);
                                sheet.set(6, rowCount, record['Open Cut Length']?record['Open Cut Length'].toFixed(2):record['Open Cut Length']);
                                sheet.set(7, rowCount, twentyMM);
                                sheet.set(8, rowCount, thirtytwoMM);
                                sheet.set(9, rowCount, sixtythreeMM);
                                sheet.set(10, rowCount, ninetyMM);
                                sheet.set(11, rowCount, onetwentyfiveMM);
                                sheet.set(12, rowCount, onesixtyMM);
                                sheet.set(13, rowCount, total);
                                sheet.set(14, rowCount, record['Top Cover (Avg in meter)']?record['Top Cover (Avg in meter)'].toFixed(2):record['Top Cover (Avg in meter)']);
                                sheet.set(15, rowCount, record['Warning Mat Length']?record['Warning Mat Length'].toFixed(2):record['Warning Mat Length']);
                                sheet.set(16, rowCount, record['Full Round Rcc Hume Pipe Used (In Mtr)/half Round']?record['Full Round Rcc Hume Pipe Used (In Mtr)/half Round'].toFixed(2):record['Full Round Rcc Hume Pipe Used (In Mtr)/half Round']);
                                sheet.set(17, rowCount, record['Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)']?record['Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)'].toFixed(2):record['Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)']);
                                sheet.set(18, rowCount, flushDate);
                                sheet.set(19, rowCount, nitroDate);
                                sheet.set(20, rowCount, record['Id_7385589082']);

                                for (let i = 1; i <= 20; i++) {
                                    sheet.align(i, rowCount, 'center');
                                }
                                rowCount++;

                                nextRecord();
                            }
                        }, function (err2) {
                            sheet.merge({ col: 1, row: rowCount }, { col: 15, row: rowCount });
                            sheet.set(1, rowCount, 'FULL ROUND RCC HUME PIPE USED (m)');
                            sheet.align(1, rowCount, 'left');
                            for (let i = 16; i <= 20; i++) {
                                sheet.set(i, rowCount, ' ');
                            }
                            sheet.set(16, rowCount, totalFullRound?totalFullRound.toFixed(2):totalFullRound);
                            sheet.align(16, rowCount, 'center');
                            rowCount++;

                            sheet.merge({ col: 1, row: rowCount }, { col: 15, row: rowCount });
                            sheet.set(1, rowCount, 'HALF ROUND RCC HUME PIPE / TILES / PRECAST USED (m)');
                            sheet.align(1, rowCount, 'left');

                            for (let i = 16; i <= 20; i++) {
                                sheet.set(i, rowCount, ' ');
                            }
                            sheet.set(17, rowCount, totalHalfRound?totalHalfRound.toFixed(2):totalHalfRound);
                            sheet.align(17, rowCount, 'center');
                            rowCount++;

                            sheet.merge({ col: 1, row: rowCount }, { col: 3, row: rowCount });
                            sheet.set(1, rowCount, 'Total Laying (m)');
                            sheet.font(1, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
                            sheet.align(1, rowCount, 'left');

                            sheet.set(4, rowCount, totalHDDValue?totalHDDValue.toFixed(2):totalHDDValue);
                            sheet.align(4, rowCount, 'center');
                            sheet.set(5, rowCount, totalMoulingValue?totalMoulingValue.toFixed(2):totalMoulingValue);
                            sheet.align(5, rowCount, 'center');
                            sheet.set(6, rowCount, totalOpenCutValue?totalOpenCutValue.toFixed(2):totalOpenCutValue);
                            sheet.align(6, rowCount, 'center');

                            for (let i = 7; i <= 12; i++) {
                                sheet.set(i, rowCount, ' ');
                            }

                            sheet.set(13, rowCount, totalLayingValue?totalLayingValue.toFixed(2):totalLayingValue);
                            sheet.align(13, rowCount, 'center');

                            for (let i = 14; i <= 20; i++) {
                                sheet.set(i, rowCount, ' ');
                            }
                            rowCount++;
                            sheet.merge({ col: 1, row: rowCount }, { col: 20, row: rowCount });
                            sheet.set(1, rowCount, '');

                            rowCount++;
                            sheet.merge({ col: 1, row: rowCount }, { col: 9, row: rowCount });
                            sheet.set(1, rowCount, 'OBJECTS USED');
                            sheet.align(1, rowCount, 'center');
                            sheet.font(1, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

                            sheet.merge({ col: 10, row: rowCount }, { col: 14, row: rowCount });
                            sheet.set(10, rowCount, 'SIZE');
                            sheet.align(10, rowCount, 'center');
                            sheet.font(10, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

                            sheet.merge({ col: 15, row: rowCount }, { col: 20, row: rowCount });
                            sheet.set(15, rowCount, 'QTY');
                            sheet.align(15, rowCount, 'center');
                            sheet.font(15, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
                            rowCount++;
                            async.forEachSeries(resultData.fittings, function (fittingObj, nextFitting) {
                                sheet.merge({ col: 1, row: rowCount }, { col: 9, row: rowCount });
                                sheet.set(1, rowCount, fittingObj.fitting);
                                sheet.align(1, rowCount, 'center');

                                sheet.merge({ col: 10, row: rowCount }, { col: 14, row: rowCount });
                                sheet.set(10, rowCount, fittingObj.size);
                                sheet.align(10, rowCount, 'center');

                                sheet.merge({ col: 15, row: rowCount }, { col: 20, row: rowCount });
                                sheet.set(15, rowCount, fittingObj.qty);
                                sheet.align(15, rowCount, 'center');
                                rowCount++;
                                nextFitting();
                            }, function (err3) {

                                sheet.merge({ col: 1, row: rowCount }, { col: 20, row: rowCount });
                                sheet.set(1, rowCount, 'Remarks:');
                                sheet.align(1, rowCount, 'left');
                                rowCount++;
                                var count = 1;
                                async.forEachSeries(mdpeRemarks, function (mdpeRemark, nextRemark) {
                                    let remarkObj = mdpeRemark;
                                    sheet.merge({ col: 1, row: rowCount }, { col: 20, row: rowCount });
                                    sheet.set(1, rowCount, count + ". " + remarkObj['Comments']);
                                    sheet.align(1, rowCount, 'left');
                                    rowCount++;
                                    count++;
                                    nextRemark();

                                },
                                    function (err4) {
                                        sheet.merge({ col: 1, row: rowCount }, { col: 20, row: rowCount });
                                        sheet.set(1, rowCount, 'Note:');
                                        sheet.align(1, rowCount, 'left');
                                        rowCount++;
                                        sheet.merge({ col: 1, row: rowCount }, { col: 20, row: rowCount });
                                        sheet.set(1, rowCount, '1. When laid parallel to any existing underground cable, drain or other utilities, the pipeline or main shall be laid with a clear distance of at least 300 mm from existing utility.');
                                        sheet.align(1, rowCount, 'left');
                                        rowCount++;
                                        sheet.merge({ col: 1, row: rowCount }, { col: 20, row: rowCount });
                                        sheet.set(1, rowCount, '2. While laying more than one new hydrocarbon pipelines or mains in the same trench, clear separation of minimum 500 mm shall be maintained between adjacent pipelines.');
                                        sheet.align(1, rowCount, 'left');
                                        rowCount++;
                                        sheet.merge({ col: 1, row: rowCount }, { col: 20, row: rowCount });
                                        sheet.set(1, rowCount, '3  GPS Coordinates to be capture at starting Point & End point & at every fitting location.');
                                        sheet.align(1, rowCount, 'left');
                                        rowCount++;

                                        // if(!dateRange.reportNo) {

                                        sheet.merge({ col: 1, row: rowCount }, { col: 3, row: rowCount });
                                        sheet.set(1, rowCount, '');
                                        sheet.align(1, rowCount, 'center');

                                        sheet.merge({ col: 4, row: rowCount }, { col: 11, row: rowCount });
                                        sheet.set(4, rowCount, 'Contractor');
                                        sheet.align(4, rowCount, 'center');
                                        sheet.font(4, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

                                        sheet.merge({ col: 12, row: rowCount }, { col: 20, row: rowCount });
                                        sheet.set(12, rowCount, 'Execution Partner');
                                        sheet.align(12, rowCount, 'center');
                                        sheet.font(12, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });


                                        rowCount++;
                                        sheet.merge({ col: 1, row: rowCount }, { col: 3, row: rowCount });
                                        sheet.set(1, rowCount, 'Name');
                                        sheet.align(1, rowCount, 'center');
                                        sheet.font(1, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

                                        sheet.merge({ col: 4, row: rowCount }, { col: 11, row: rowCount });
                                        sheet.set(4, rowCount, contractor[0].name || " ");
                                        sheet.align(4, rowCount, 'center');

                                        sheet.merge({ col: 12, row: rowCount }, { col: 20, row: rowCount });
                                        sheet.set(12, rowCount, pmc[0].name || " ");
                                        sheet.align(12, rowCount, 'center');

                                        rowCount++;
                                        sheet.merge({ col: 1, row: rowCount }, { col: 3, row: rowCount });
                                        sheet.set(1, rowCount, 'Date');
                                        sheet.align(1, rowCount, 'center');
                                        sheet.font(1, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

                                        sheet.merge({ col: 4, row: rowCount }, { col: 11, row: rowCount });
                                        sheet.set(4, rowCount, dateRange.vendorDate);
                                        sheet.align(4, rowCount, 'center');

                                        sheet.merge({ col: 12, row: rowCount }, { col: 20, row: rowCount });
                                        sheet.set(12, rowCount, dateRange.vendorDate);
                                        sheet.align(12, rowCount, 'center');
                                        // }
                                        // data['reportName'] = 'PELayingReport';
                                        // excelConstants.saveReportNumber(data, function () {
                                            callback(workbook);
                                        // })
                                    })
                            })
                        })
                    });
                    });
                })
            }
            else if( excelData.message && (data.type=="mail" || data.type=="download") ) {
                callback({message:commonFun.messages.noDataFound,status:commonFun.statusCodes.noDataStatusCode});
            }
            else {
                callback(workbook);
            }
        }
        else if( data.type=="mail" || data.type=="download" ) {
            callback({message:commonFun.messages.noDataFound,status:commonFun.statusCodes.noDataStatusCode});
        }   
        else {
            callback(workbook);
        }
        
        
    });
}


module.exports = {
    generateReport: generateReport
}
