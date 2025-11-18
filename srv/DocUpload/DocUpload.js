const XLSX = require('xlsx');
const mongodb = require('mongodb');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
var commonFunc = require('../ExcelDownload/MainFiles/form');
const { MongoClient } = require("mongodb");
let client = new MongoClient(uri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
const uploadData=require("./UploadData");
const { ObjectId } = require('bson');
const records=require('./StoreDetailRecord')

// async function DocUpload(datas, callback) {

//   // Decode the base64 string to a buffer
//   const buffer = Buffer.from(datas.base64, 'base64');

//   // Read the Excel workbook from the buffer
//   const workbook = XLSX.read(buffer, { type: 'buffer',cellDates: true });
//   const sheetName = workbook.SheetNames[0];
//   const sheet = workbook.Sheets[sheetName];

//   // Convert the sheet to JSON while preserving empty cells
//   const data = XLSX.utils.sheet_to_json(sheet, {
//     raw: true,            // Keep data in raw format
//     defval: '',           // Specify default value for empty cells
//     blankrows: true,
//     header: 2        // Include blank rows
//   });

//   // Check if the data is empty
//   if (data.length === 0) {
//     callback({ status: 400, message: "The Excel is Empty" })
//   }

  
//   const [firstElement, ...otherElements] = data;
//   console.log('First Element:', firstElement); // Outputs the first object
//   console.log('Other Elements:', otherElements);

//   await fetchAssetStore(firstElement.formId,data,datas,function(res){
//     callback(res)
//   });
//   console.log(collectionName);

//   // callback({ status: 200, message: 'Data inserted successfully', insertedRows: formattedData.length });

// }//uncomment incase below fails

async function DocUpload(datas, callback) {
  try {
    const buffer = Buffer.from(datas.base64, "base64");
    const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet, {
      raw: true,
      defval: "",
      blankrows: true,
      header: 2,
    });
    if (data.length === 0) {
      return callback({ status: 400, message: "The Excel is Empty" });
    }
    const [firstElement, ...otherElements] = data;
    if (!client.topology || !client.topology.isConnected()) {
      await client.connect();
    }
    fetchAssetStore(firstElement.formId, data, datas, function (res) {
      callback(res);
    });
  } catch (err) {
    callback({ status: 500, message: "Internal server error", error: err.message });
  }
}

// function fetchAssetStore(formId, data,payload,callback) {
//   return new Promise((resolve, reject) => {
//     const storeMapping = {
//       [commonFunc.mdpeForms.CommercialMetersMDPE.formId]: "MDPECommercialMetersStores",
//       [commonFunc.mdpeForms.CouplerMDPE.formId]: "MDPECouplerStores",
//       [commonFunc.mdpeForms.DRSMDPE.formId]: "MDPEDRSStores",
//       [commonFunc.mdpeForms.ElbowMDPE.formId]: "MDPEElbowStores",
//       [commonFunc.mdpeForms.EndCap.formId]: "MDPEEndCapStores",
//       [commonFunc.mdpeForms.MRSMDPE.formId]: "MDPEMRSStores",
//       [commonFunc.mdpeForms.PEValveMDPE.formId]: "MDPEPEValveStores",
//       [commonFunc.mdpeForms.PipeMDPE.formId]: "MDPECoilStores",
//       [commonFunc.mdpeForms.ReducerMDPE.formId]: "MDPEReducerStores",
//       [commonFunc.mdpeForms.SaddleMDPE.formId]: "MDPESaddleStores",
//       [commonFunc.mdpeForms.ServiceRegulatorMDPE.formId]: "MDPEServiceRegulatorStores",
//       [commonFunc.mdpeForms.TeeMDPE.formId]: "MDPETeeStores",
//       [commonFunc.mdpeForms.TransitionFittingMDPE.formId]: "MDPETransitionFittingStores",
//       [commonFunc.forms.Bend.formId]: "SteelBendStores",
//       [commonFunc.forms.Elbow.formId]: "SteelElbowStores",
//       [commonFunc.forms.Cap.formId]: "SteelCapStores",
//       [commonFunc.forms.Reducer.formId]: "SteelReducerStores",
//       [commonFunc.forms.Tee.formId]: "SteelTeeStores",
//       [commonFunc.forms.valve.formId]: "SteelValveStores",
//       [commonFunc.forms.Pipe.formId]: "SteelPipe"
//     };

//     const storeName = storeMapping[formId];
//     if (storeName) {
//       // Dynamically call the function based on storeName
//       if (uploadData[storeName] && storeName.includes("Steel")) {
//         uploadData[storeName](data,payload, function (result) {
//           callback(result);
//         });
//       }else if(storeName && storeName.includes("MDPE")){
//         // uploadData.MDPEStores(data,payload,storeName, function (result) {
//         //   callback(result);
//         // });
//         uploadData[storeName](data,payload, function (result) {
//           callback(result);
//         });
//       } else {
//         callback({ message: `Function ${storeName} not found in uploadData`, status: "500" });
//       }
//     } else {
//       callback({ message: "No Store Found", status: "204" });
//     }
//   });
// }//uncomment if below fails

function fetchAssetStore(formId, data, payload, callback) {
  return new Promise((resolve, reject) => {
    const storeMapping = {
      [commonFunc.mdpeForms.CommercialMetersMDPE.formId]: "MDPECommercialMetersStores",
      [commonFunc.mdpeForms.CouplerMDPE.formId]: "MDPECouplerStores",
      [commonFunc.mdpeForms.DRSMDPE.formId]: "MDPEDRSStores",
      [commonFunc.mdpeForms.ElbowMDPE.formId]: "MDPEElbowStores",
      [commonFunc.mdpeForms.EndCap.formId]: "MDPEEndCapStores",
      [commonFunc.mdpeForms.MRSMDPE.formId]: "MDPEMRSStores",
      [commonFunc.mdpeForms.PEValveMDPE.formId]: "MDPEPEValveStores",
      [commonFunc.mdpeForms.PipeMDPE.formId]: "MDPECoilStores",
      [commonFunc.mdpeForms.ReducerMDPE.formId]: "MDPEReducerStores",
      [commonFunc.mdpeForms.SaddleMDPE.formId]: "MDPESaddleStores",
      [commonFunc.mdpeForms.ServiceRegulatorMDPE.formId]: "MDPEServiceRegulatorStores",
      [commonFunc.mdpeForms.TeeMDPE.formId]: "MDPETeeStores",
      [commonFunc.mdpeForms.TransitionFittingMDPE.formId]: "MDPETransitionFittingStores",
      [commonFunc.forms.Bend.formId]: "SteelBendStores",
      [commonFunc.forms.Elbow.formId]: "SteelElbowStores",
      [commonFunc.forms.Cap.formId]: "SteelCapStores",
      [commonFunc.forms.Reducer.formId]: "SteelReducerStores",
      [commonFunc.forms.Tee.formId]: "SteelTeeStores",
      [commonFunc.forms.valve.formId]: "SteelValveStores",
      [commonFunc.forms.Pipe.formId]: "SteelPipe",
    };
    const storeName = storeMapping[formId];
    if (storeName) {
      if (uploadData[storeName] && storeName.includes("Steel")) {
        uploadData[storeName](data, payload, function (result) {
          callback(result);
        });
      } else if (storeName && storeName.includes("MDPE")) {
        uploadData[storeName](data, payload, function (result) {
          callback(result);
        });
      } else {
        callback({ message: `Function ${storeName} not found in uploadData`, status: "500" });
      }
    } else {
      callback({ message: "Please Upload a Valid File", status: "204" });
    }
  });
}

module.exports = {
  DocUpload: DocUpload
}