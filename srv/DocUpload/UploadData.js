// const XLSX = require('xlsx');
// const mongodb = require('mongodb');
// // const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
// const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
// var commonFunc = require('../ExcelDownload/MainFiles/form');
// const { MongoClient } = require("mongodb");
// let client = new MongoClient(uri, {
//   useNewUrlParser: true,
//   useUnifiedTopology: true,
// });
// const { ObjectId } = require('bson');
// const records = require('./StoreDetailRecord');
// var commonFunc = require('../ExcelDownload/MainFiles/form');
// const storesEditsSchema = require('./StoresEdits.json');


// const validationFunctions = {
//   Text: (value) => {
//     if (value === null || value === undefined || value === '') return true;
//     return true;
//   },
//   Decimal: (value) => {
//     if (value === null || value === undefined || value === '') return true;
//     const decimalPattern = /^-?\d+(\.\d+)?$/;
//     return decimalPattern.test(value);
//   },
//   Number: (value) => {
//     if (value === null || value === undefined || value === '') return true;
//     if (typeof value === 'string' && /^\d+$/.test(value)) {
//       value = Number(value);
//     }
//     return typeof value === 'number' && !isNaN(value);
//   },
//   Dropdown: (value, options) => {
//     if (value === null || value === undefined || value === '') return true;
//     return options.includes(value);
//   },
//   Alphabets: (value) => {
//     if (value === null || value === undefined || value === '') return true;
//     return /^[a-zA-Z\s]+$/.test(value);
//   },
//   Date: (value) => {
//     if (value === null || value === undefined || value === '') return true;
//     const date = new Date(value);
//     if (isNaN(date.getTime())) {
//       return false;
//     }
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);
//     return date <= today;
//   }
// };

// function validateField(value, fieldType, options = []) {
//   if (!validationFunctions[fieldType]) {
//     return false;
//   }
//   return fieldType === 'Dropdown'
//     ? validationFunctions[fieldType](value, options.map(option => option.key))
//     : validationFunctions[fieldType](value);
// }

// function validateItem(item, schema) {
//   const errors = [];

//   schema.forEach(field => {
//     const { key, type, options } = field;
//     const value = item[key];

//     if (value !== undefined && !validateField(value, type, options)) {
//       errors.push(`Invalid value for "${key}": ${value} (Expected type: ${type})`);
//     }
//   });

//   return errors;
// }

// function validateData(otherElements, schema) {
//   const results = [];

//   otherElements.forEach((item, index) => {
//     const itemErrors = validateItem(item, schema);

//     if (itemErrors.length > 0) {
//       results.push({
//         itemIndex: index + 1,
//         errors: itemErrors
//       });
//     }
//   });

//   return results.length > 0 ? results : "Success";
// }


// async function validateNonEmptyFields(otherElements, mandatoryFields, callback) {
//   const nonEmptyRecords = otherElements.filter(item =>
//     Object.values(item).some(value => Boolean(value))
//   );
//   const missingMandatoryFields = nonEmptyRecords.filter(item =>
//     mandatoryFields.some(field => {
//       const value = item[field];
//       return !value || String(value).trim() === '';
//     })
//   );


//   if (missingMandatoryFields.length > 0) {
//     const missingCount = missingMandatoryFields.length;
//     return callback({
//       status: 209,
//       message: [`Validation Error: ${missingCount} record(s) are missing '${mandatoryFields.toString()}' field.`]
//     });
//   }


//   return null;
// }

// async function processSteelData(data, payload, assetName, collectionName, uniqueFields, callback) {
//   try {
//     const typeSchema = storesEditsSchema["Steel"][assetName];
//     const [firstElement, ...otherElements] = data;

//     if (firstElement.formId !== payload.formId) {
//       return callback({ status: 204, message: 'Please Upload Valid File' });
//     }

//     const pipeNumbers = otherElements.map(item => item[uniqueFields]).filter(Boolean);
//     const lowerCasePipeNumbers = pipeNumbers.map(pipeNo => String(pipeNo).toLowerCase());
//     const upperCasePipeNumbers = pipeNumbers.map(pipeNo => String(pipeNo).toUpperCase());
//     const uniquePipeNumbers = new Set(pipeNumbers);

//     if (pipeNumbers.length !== uniquePipeNumbers.size) {
//       return callback({ status: 204, message: `Duplicate ${uniqueFields} found in the input data` });
//     }

//     const existingPipes = await client.db("AGPTRIAL").collection(collectionName).find({
//       [uniqueFields]: {
//         $in: [...new Set([...lowerCasePipeNumbers, ...upperCasePipeNumbers])]
//       }
//     }).toArray();
//     if (existingPipes.length > 0) {
//       const existingPipeNos = existingPipes.map(pipe => pipe[uniqueFields]).join(', ');
//       return callback({ status: 204, message: `The following ${uniqueFields}(s) already exist in the database: ${existingPipeNos}` });
//     }

//     const specialCharacterRegex = /^[^a-zA-Z0-9]+$/;
//     for (let pipeNo of pipeNumbers) {
//       if (specialCharacterRegex.test(pipeNo)) {
//         return callback({ status: 204, message: `Invalid ${uniqueFields}: '${pipeNo}' contains only special characters.` });
//       }
//     }

//     let validationResult;
//     await validateNonEmptyFields(otherElements, [uniqueFields], function (res){
//       validationResult=res
//     });
//     if (validationResult) return callback(validationResult);

//     const validationResults = validateData(otherElements, typeSchema);
//     if (validationResults !== "Success") {
//       return callback({ status: 208, message: validationResults });
//     }

//     const assetsform = await client.db("AGPTRIAL").collection("AssetsForm").findOne({ _id: ObjectId.createFromHexString(firstElement.formId) }, {
//       projection: { objectType: 1, name: 1, displayField: 1 }
//     });
//     const user = await client.db("AGPTRIAL").collection('Users').findOne({ 'username': payload.storeUserName });
//     const vendors = await client.db("AGPTRIAL").collection('Vendors').findOne({ '_id': user.vendor._id });

//     for (let element of otherElements) {
//       for (let key in element) {
//         const field = typeSchema.find(f => f.key === key);

//         if (field) {
//           switch (field.type) {
//             case 'Text':
//             case 'Alphabets':
//               if (typeof element[key] !== 'string') {
//                 element[key] = String(element[key]);
//               }
//               break;

//             case 'Number':
//               if (typeof element[key] === 'string' && element[key] === '') {
//                 element[key] = 0;
//               }
//               else if (typeof element[key] === 'string' && !isNaN(element[key])) {
//                 element[key] = parseInt(element[key], 10);
//               } else if (isNaN(element[key])) {
//                 element[key] = 0;
//               }
//               break;

//             case 'Decimal':
//               if (typeof element[key] === 'string' && element[key] === '') {
//                 element[key] = 0.00;
//               }
//               else if (typeof element[key] === 'string' && !isNaN(element[key])) {
//                 element[key] = parseFloat(element[key]);
//               } else if (isNaN(element[key])) {
//                 element[key] = 0.0;
//               }
//               break;

//             default:
//               break;
//           }
//         }
//       }

//       const result = [];
//       assetsform.displayField.forEach(item => {
//         if (element.hasOwnProperty(item.id)) {
//           let obj = {};
//           obj[item.label] = element[item.id] || null;
//           result.push(obj);
//         }
//       });

//       if (result.length > 0) {
//         element['displayName'] = result;
//       }

//       if (user) {
//         element['storeUser'] = { '_id': user._id, "username": user.name };
//       }

//       if (element['Quantity'] || element['Quantity'] === '' || element['Quantity'] === 0) { element['Quantity'] = 1; }
//       if (element['Length']) { element['Length (m)'] = parseInt(element['Length']) }
//       element['Vendor'] = vendors.name;
//       element['VendorId'] = vendors._id;
//       element['formId'] = ObjectId.createFromHexString(firstElement.formId);
//       element['Status'] = 'New';
//       element['formName'] = assetName;
//       element['departmentName'] = payload.departmentName;
//       try {
//         element[uniqueFields] = element[uniqueFields]?.toString() || element[uniqueFields];
//       } catch (err) {
//         element[uniqueFields] = element[uniqueFields];
//       }
//       element['departmentId'] = ObjectId.createFromHexString(payload.departmentId);
//     }
//     const formatted = mergeWithSchema(otherElements, records[collectionName]);
//     await client.db("AGPTRIAL").collection(collectionName).insertMany(formatted);

//     callback({ status: 200, message: 'Data inserted successfully', insertedRows: formatted.length });

//   } catch (err) {
//     console.error("Error in processSteelData:", err);
//     return callback({ status: 500, message: "Internal server error", error: err });
//   }
// }

// async function SteelPipe(data, payload, callback) {
//   let response;
//   try {
//     await processSteelData(data, payload, "Pipe", "SteelPipe", "Pipe No", function (res) {
//       response = res;
//     });
//     return callback(response);
//   } catch (err) {
//     console.error("Error in SteelPipe:", err);
//     return callback({ status: 500, message: "Internal server error", error: err });
//   }
// }


// async function SteelCapStores(data, payload, callback) {
//   let response;
//   try {
//     await processSteelData(data, payload, "Caps", "SteelCapStores", "Cap No", function (res) {
//       response = res;
//     });
//     return callback(response);
//   } catch (err) {
//     console.error("Error in SteelCapStores:", err);
//     return callback({ status: 500, message: "Internal server error", error: err });
//   }
// }

// async function SteelTeeStores(data, payload, callback) {
//   let response;
//   try {
//     await processSteelData(data, payload, "Tee", "SteelTeeStores", "Tee No", function (res) {
//       response = res;
//     });
//     return callback(response);
//   } catch (err) {
//     console.error("Error in SteelTeeStores:", err);
//     return callback({ status: 500, message: "Internal server error", error: err });
//   }

// }

// async function SteelValveStores(data, payload, callback) {
//   let response;
//   try {
//     await processSteelData(data, payload, "Valve", "SteelValveStores", "ID", function (res) {
//       response = res;
//     });
//     return callback(response);
//   } catch (err) {
//     console.error("Error in SteelValveStores:", err);
//     return callback({ status: 500, message: "Internal server error", error: err });
//   }
// }

// async function SteelBendStores(data, payload, callback) {
//   let response;
//   try {
//     await processSteelData(data, payload, "Bend", "SteelBendStores", "Bend Number", function (res) {
//       response = res;
//     });
//     return callback(response);
//   } catch (err) {
//     console.error("Error in SteelBendStores:", err);
//     return callback({ status: 500, message: "Internal server error", error: err });
//   }
// }


// async function SteelReducerStores(data, payload, callback) {
//   let response;
//   try {
//     await processSteelData(data, payload, "Reducer", "SteelReducerStores", "Reducer Number", function (res) {
//       response = res;
//     });
//     return callback(response);
//   } catch (err) {
//     console.error("Error in SteelPipe:", err);
//     return callback({ status: 500, message: "Internal server error", error: err });
//   }
// }

// async function SteelElbowStores(data, payload, callback) {
//   let response;
//   try {
//     await processSteelData(data, payload, "Elbow", "SteelElbowStores", "Elbow No", function (res) {
//       response = res;
//     });
//     return callback(response);
//   } catch (err) {
//     console.error("Error in SteelPipe:", err);
//     return callback({ status: 500, message: "Internal server error", error: err });
//   }
// }

// async function processMDPEData(data, payload, collectionName, schemaType, type, checkMandatory = true, checkDuplicate = true) {
//   try {
//     const headers = Object.keys(data[0]);
//     const formattedData = data.map(row => Object.fromEntries(headers.map(header => [header, row[header]])));
//     const [firstElement, ...otherElements] = data;

//     let assetsform = await client.db("AGPTRIAL").collection("AssetsForm").findOne(
//       { _id: ObjectId.createFromHexString(firstElement.formId) },
//       { projection: { objectType: 1, name: 1, displayField: 1 } }
//     );

//     const user = await client.db("AGPTRIAL").collection("Users").findOne({ username: payload.storeUserName });

//     const typeSchema = storesEditsSchema['MDPE'][assetsform.name];
//     const validationResults = validateData(otherElements, typeSchema);
//     if (validationResults !== "Success") return { status: 208, message: validationResults };

//     if (checkDuplicate) {
//       const uniqueFields = storesEditsSchema['Validation']["MDPE"][assetsform.name]['Duplicate'];
//       const uniqueCheck = await validateDocumentsForInsertion(collectionName, otherElements, uniqueFields);
//       if (!uniqueCheck.success) return { status: 209, message: uniqueCheck.errors };
//     }

//     if (checkMandatory) {
//       const mandatoryFields = storesEditsSchema['Validation']["MDPE"][assetsform.name]['Mandatory'];
//       const mandatoryCheck = await validateMandatoryFields(otherElements, mandatoryFields);
//       if (!mandatoryCheck.success) return { status: 209, message: mandatoryCheck.errors };
//     }

//     const enrichResult = await enrichElements(otherElements, assetsform, payload, user, firstElement.formId, type,typeSchema);

//     if (!enrichResult.success) {

//       return { status: 204, message: enrichResult.errors || "Internal Server Error"};

//     }

//     const formatted = mergeWithSchema(otherElements, records[collectionName]);
//     await client.db("AGPTRIAL").collection(collectionName).insertMany(formatted);
//     return { status: 200, message: 'Data inserted successfully', insertedRows: formattedData.length - 1 };

//   } catch (error) {
//     console.error(`Error processing data in ${collectionName}:`, error);
//     return { status: 500, message: "Internal Server Error" };
//   }
// }

// async function enrichElements(elements, assetsform, payload, user, formId, type,typeSchema) {
//   const vendors = await client.db("AGPTRIAL").collection('Vendors').findOne({ '_id': user.vendor._id });
//   elements.forEach(element => {
//     Object.keys(element).forEach(key => {
//       const field = typeSchema.find(f => f.key === key);

//       if (field) {
//         switch (field.type) {
//           case 'Text':
//           case 'Alphabets':
//             if (typeof element[key] !== 'string') {
//               element[key] = String(element[key]); 
//             }
//             break;
//           case 'Number':
//             if (typeof element[key] === 'string' && element[key] === '') {
//               element[key] = 0;
//             }
//             else if (typeof element[key] === 'string' && !isNaN(element[key])) {
//               element[key] = parseInt(element[key], 10);  
//             } else if (isNaN(element[key])) {
//               element[key] = 0;  
//             }
//             break;

//           case 'Decimal':
//             if (typeof element[key] === 'string' && element[key] === '') {
//               element[key] = 0.00;
//             }
//             else if (typeof element[key] === 'string' && !isNaN(element[key])) {
//               element[key] = parseFloat(element[key]);  // Convert string to decimal
//             } else if (isNaN(element[key])) {
//               element[key] = 0.0;  // Default to 0.0 if not a valid decimal
//             }
//             break;

//           default:
//             break;
//         }
//       }
//     })
//     element['displayName'] = assetsform.displayField.map(item => {
//       return { [item.label]: element[item.id] || null };
//     });

//     element['storeUser'] = { username: payload.storeUserName };
//     if (user) element['storeUser']._id = user._id;

//     if (payload.VendorName) element['Vendor'] = { VendorName: payload.VendorName };
//     element['Vendor'] = vendors.name;
//     element['VendorId'] = vendors._id;
//     element['formId'] = ObjectId.createFromHexString(formId);
//     element['departmentName'] = payload.departmentName;
//     element['departmentId'] = ObjectId.createFromHexString(payload.departmentId);

//     if (element['Batch Number/ Lot No']) {
//       element['Batch Number/Lot No'] = element['Batch Number/ Lot No'];
//       delete element['Batch Number/ Lot No'];
//     }

//     if (type === "CoilStores") {
//       if (!element['Pipe Length'] || element['Pipe Length'] === '' || element['Pipe Length'] === 0) {
//         element['Pipe Length'] = 1;
//       }
//       element['Coil Number/Batch Number'] = element['Coil Number/Batch Number'].toString();
//       if (element['Diameter (mm)']) {
//         element['Diameter'] = element['Diameter (mm)'];
//         delete element['Diameter (mm)']
//       }
//     }
//     else if (type === "ElbowStores") {
//       if (element['Diameter (mm)']) {
//         element['Diameter'] = element['Diameter (mm)'];
//         delete element['Diameter (mm)'];
//       }
//       if (!element['Quantity'] || element['Quantity'] === '' || element['Quantity'] === 0) {
//         element['Quantity'] = 1;
//       }
//     } else {
//       if (!element['Quantity'] || element['Quantity'] === '' || element['Quantity'] === 0) {
//         element['Quantity'] = 1;
//       }
//     }
//   });
//   return { success: true };
// }

// async function MDPECoilStores(data, payload, callback) {
//   const result = await processMDPEData(data, payload, "MDPECoilStores", "MDPECoil", "CoilStores", true, true); // Enable or disable checks as needed
//   callback(result);
// }

// async function MDPEElbowStores(data, payload, callback) {
//   const result = await processMDPEData(data, payload, "MDPEElbowStores", "MDPEElbow", "ElbowStores", false, false); // Enable or disable checks as needed
//   callback(result);
// }

// async function MDPEReducerStores(data, payload, callback) {
//   const result = await processMDPEData(data, payload, "MDPEReducerStores", "MDPEReducer", "ReducerStores", false, false); // Enable or disable checks as needed
//   callback(result);
// }

// async function MDPECouplerStores(data, payload, callback) {
//   const result = await processMDPEData(data, payload, "MDPECouplerStores", "MDPECoupler", "CouplerStores", false, false); // Enable or disable checks as needed
//   callback(result);
// }

// async function MDPETeeStores(data, payload, callback) {
//   const result = await processMDPEData(data, payload, "MDPETeeStores", "MDPETee", "TeeStores", false, false); // Enable or disable checks as needed
//   callback(result);
// }

// async function MDPEEndCapStores(data, payload, callback) {
//   const result = await processMDPEData(data, payload, "MDPEEndCapStores", "MDPEEndCap", "EndCapStores", false, false); // Enable or disable checks as needed
//   callback(result);
// }

// async function MDPETransitionFittingStores(data, payload, callback) {
//   const result = await processMDPEData(data, payload, "MDPETransitionFittingStores", "MDPETransitionFitting", "TransitionFittingStores", false, false); // Enable or disable checks as needed
//   callback(result);
// }

// async function MDPEPEValveStores(data, payload, callback) {
//   const result = await processMDPEData(data, payload, "MDPEPEValveStores", "MDPEPEValve", "PEValveStores", false, false); // Enable or disable checks as needed
//   callback(result);
// }

// async function MDPEServiceRegulatorStores(data, payload, callback) {
//   const result = await processMDPEData(data, payload, "MDPEServiceRegulatorStores", "MDPEServiceRegulator", "ServiceRegulatorStores", false, false); // Enable or disable checks as needed
//   callback(result);
// }

// async function MDPEMRSStores(data, payload, callback) {
//   const result = await processMDPEData(data, payload, "MDPEMRSStores", "MDPEMRS", "MRSStores", false, false); // Enable or disable checks as needed
//   callback(result);
// }

// async function MDPEDRSStores(data, payload, callback) {
//   const result = await processMDPEData(data, payload, "MDPEDRSStores", "MDPEDRS", "DRSStores", false, false); // Enable or disable checks as needed
//   callback(result);
// }

// async function MDPECommercialMetersStores(data, payload, callback) {
//   const result = await processMDPEData(data, payload, "MDPECommercialMetersStores", "MDPECommercialMeters", "CommercialMetersStores", false, false); // Enable or disable checks as needed
//   callback(result);
// }

// async function MDPESaddleStores(data, payload, callback) {
//   const result = await processMDPEData(data, payload, "MDPESaddleStores", "MDPESaddle", "SaddleStores", false, false); // Enable or disable checks as needed
//   callback(result);
// }




// async function validateDocumentsForInsertion(collectionName, formatted, uniqueFields) {
//   const db = client.db("AGPTRIAL");
//   const collection = db.collection(collectionName);

//   let errors = [];
//   const seenRecords = new Set();

//   for (const record of formatted) {
//     const emptyFields = uniqueFields
//       .filter(field => !record.hasOwnProperty(field) || record[field] === null || record[field] === undefined || record[field] === "")
//       .map(field => `${field}: missing or empty`);

//     if (emptyFields.length > 0) {
//       errors.push(`Record missing required values: { ${emptyFields.join(", ")} }`);
//     }

//     const uniqueIdentifier = uniqueFields.map(field => record[field]).join('|');

//     if (seenRecords.has(uniqueIdentifier)) {
//       errors.push(`Duplicate record found within input data for fields { ${uniqueFields.map(field => `${field}: ${record[field]}`).join(", ")} }`);
//       continue; 
//     }
//     seenRecords.add(uniqueIdentifier);

//     const query = {};
//     uniqueFields.forEach(field => {
//       query[field] = record[field];
//     });

//     const duplicate = await collection.findOne(query);
//     if (duplicate) {
//       const fieldDetails = uniqueFields
//         .map(field => `${field}: ${duplicate[field] !== undefined ? duplicate[field] : "missing"}`)
//         .join(", ");
//       errors.push(`Duplicate record found in the database with combination of fields { ${fieldDetails} }`);
//     }
//   }

//   if (errors.length > 0) {
//     return { success: false, errors };
//   }

//   return { success: true, errors: [] };
// }



// async function validateMandatoryFields(formatted, mandatoryFields) {
//   let errors = [];

//   for (const record of formatted) {
//     const missingFields = mandatoryFields
//       .filter(field => !record.hasOwnProperty(field) || record[field] === undefined)
//       .map(field => `${field}: missing`);

//     if (missingFields.length > 0) {
//       errors.push(`Record missing mandatory fields: { ${missingFields.join(", ")} }`);
//     }
//   }
//   if (errors.length > 0) {
//     return { success: false, errors };
//   }
//   return { success: true, errors: [] };
// }




// function mergeWithSchema(payload, schema) {
//   return Object.values(payload).map(record => {
//     const completeRecord = { ...schema };

//     Object.keys(completeRecord).forEach(key => {
//       if (record.hasOwnProperty(key)) {
//         if (key === 'storeUser') {
//           completeRecord[key] = mergeStoreUser(record[key], completeRecord[key]);
//         } else {
//           completeRecord[key] = record[key];
//         }
//       }
//     });

//     return completeRecord;
//   });
// }

// function mergeStoreUser(payloadStoreUser, schemaStoreUser) {
//   const completeStoreUser = { ...schemaStoreUser }; 
//   if (payloadStoreUser._id) {
//     completeStoreUser._id = payloadStoreUser._id; 
//   }

//   if (payloadStoreUser.username) {
//     completeStoreUser.username = payloadStoreUser.username; 
//   }

//   return completeStoreUser;
// }

// module.exports = {
//   SteelPipe: SteelPipe,
//   SteelCapStores: SteelCapStores,
//   SteelElbowStores: SteelElbowStores,
//   SteelTeeStores: SteelTeeStores,
//   SteelBendStores: SteelBendStores,
//   SteelValveStores: SteelValveStores,
//   SteelReducerStores: SteelReducerStores,
//   // MDPEStores: MDPEStores,
//   MDPECoilStores: MDPECoilStores,
//   MDPEElbowStores: MDPEElbowStores,
//   MDPEReducerStores: MDPEReducerStores,
//   MDPECouplerStores: MDPECouplerStores,
//   MDPETeeStores: MDPETeeStores,
//   MDPEEndCapStores: MDPEEndCapStores,
//   MDPETransitionFittingStores: MDPETransitionFittingStores,
//   MDPEPEValveStores: MDPEPEValveStores,
//   MDPEServiceRegulatorStores: MDPEServiceRegulatorStores,
//   MDPECommercialMetersStores: MDPECommercialMetersStores,
//   MDPEDRSStores: MDPEDRSStores,
//   MDPEMRSStores: MDPEMRSStores,
//   MDPESaddleStores: MDPESaddleStores
// }//uncomment this if below fails

const { ObjectId } = require("bson");
const orConditions = require("./StoresEdits.json");
const records = require("./StoreDetailRecord");
const commonFunc = require("../ExcelDownload/MainFiles/form");
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const { MongoClient } = require("mongodb");
let client = new MongoClient(uri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
let storesEditsSchema;
async function getStoresEdits() {
  storesEditsSchema = await client.db("AGPTRIAL").collection("StoresSchema").findOne();
}
getStoresEdits();
const validationFunctions = {
  Text: (value) => {
    if (value === null || value === undefined || value === "") return true;
    return true;
  },
  Decimal: (value) => {
    if (value === null || value === undefined || value === "") return true;
    const decimalPattern = /^-?\d+(\.\d+)?$/;
    return decimalPattern.test(value);
  },
  Number: (value) => {
    if (value === null || value === undefined || value === "") return true;
    if (typeof value === "string" && /^\d+$/.test(value)) {
      value = Number(value);
    }
    return typeof value === "number" && !isNaN(value);
  },
  Dropdown: (value, options) => {
    if (value === null || value === undefined || value === "") return true;
    return options.includes(value);
  },
  Alphabets: (value) => {
    if (value === null || value === undefined || value === "") return true;
    return /^[a-zA-Z\s]+$/.test(value);
  },
  Date: (value) => {
    if (value === null || value === undefined || value === "") return true;
    const date = new Date(value);
    if (isNaN(date.getTime())) {
      return false;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date <= today;
  },
};
function validateField(value, fieldType, options = []) {
  if (!validationFunctions[fieldType]) {
    return false;
  }
  return fieldType === "Dropdown"
    ? validationFunctions[fieldType](value, options.map((option) => option.key))
    : validationFunctions[fieldType](value);
}
function validateItem(item, schema, uniqueFields) {
  const errors = [];
  schema.forEach((field) => {
    const { key, type, options } = field;
    const value = item[key];
    if (value !== undefined && !validateField(value, type, options)) {
      if (uniqueFields) {
        errors.push(`Invalid value in ${uniqueFields} : ${item[uniqueFields]} for "${key}": ${value} (Expected type: ${type})`);
      }
      else if (item['Coil Number/Batch Number']) {
        errors.push(`Invalid value in Coil Number : ${item["Coil Number/Batch Number"]} for "${key}": ${value} (Expected type: ${type})`);
      }
      else
        errors.push(`Invalid value for "${key}": ${value} (Expected type: ${type})`);
    }
  });
  return errors;
}
function validateData(otherElements, schema, uniqueFields) {
  const results = [];
  otherElements.forEach((item, index) => {
    const itemErrors = validateItem(item, schema, uniqueFields);
    if (itemErrors.length > 0) {
      results.push({
        itemIndex: index + 1,
        errors: itemErrors,
      });
    }
  });
  return results.length > 0 ? results : "Success";
}
// async function validateNonEmptyFields(otherElements, mandatoryFields, callback) {
//   const nonEmptyRecords = otherElements.filter((item) =>
//     Object.values(item).some((value) => Boolean(value))
//   );
//   const missingMandatoryFields = nonEmptyRecords.filter((item) =>
//     mandatoryFields.some((field) => {
//       const value = item[field];
//       return !value || String(value).trim() === "";
//     })
//   );
//   if (missingMandatoryFields.length > 0) {
//     const missingCount = missingMandatoryFields.length;
//     return callback({
//       status: 209,
//       message: [
//         `Validation Error: ${missingCount} record(s) are missing '${mandatoryFields.toString()}' field.`,
//       ],
//     });
//   }
//   return null;
// }


async function validateNonEmptyFields(otherElements, mandatoryFields, callback) {
  const nonEmptyRecords = otherElements.filter(item =>
    Object.values(item).some(value => String(value).trim() !== '')
  );

  otherElements.length = 0;
  otherElements.push(...nonEmptyRecords);

  const missingMandatoryFields = nonEmptyRecords.filter(item =>
    mandatoryFields.some(field => {
      const value = item[field];
      return !value || String(value).trim() === '';
    })
  );

  if (missingMandatoryFields.length > 0) {
    const missingCount = missingMandatoryFields.length;
    return callback({
      status: 209,
      message: [`Validation Error: ${missingCount} record(s) are missing '${mandatoryFields.toString()}' field.`]
    });
  }

  return null;
}


function mergeWithSchema(payload, schema) {
  return Object.values(payload).map((record) => {
    const completeRecord = { ...schema };
    Object.keys(completeRecord).forEach((key) => {
      if (record.hasOwnProperty(key)) {
        if (key === "storeUser") {
          completeRecord[key] = mergeStoreUser(record[key], completeRecord[key]);
        } else {
          completeRecord[key] = record[key];
        }
      }
    });
    return completeRecord;
  });
}
function mergeStoreUser(payloadStoreUser, schemaStoreUser) {
  const completeStoreUser = { ...schemaStoreUser };
  if (payloadStoreUser._id) {
    completeStoreUser._id = payloadStoreUser._id;
  }
  if (payloadStoreUser.username) {
    completeStoreUser.username = payloadStoreUser.username;
  }
  return completeStoreUser;
}
async function validateDocumentsForInsertion(collectionName, formatted, uniqueFields) {
  const db = client.db("AGPTRIAL");
  const collection = db.collection(collectionName);
  let errors = [];
  const seenRecords = new Set();
  for (const record of formatted) {
    const emptyFields = uniqueFields
      .filter(
        (field) =>
          !record.hasOwnProperty(field) ||
          record[field] === null ||
          record[field] === undefined ||
          record[field] === ""
      )
      .map((field) => `${field}: missing or empty`);
    if (emptyFields.length > 0) {
      errors.push(`Record missing required values: { ${emptyFields.join(", ")} }`);
    }
    const uniqueIdentifier = uniqueFields.map((field) => record[field]).join("|");
    if (seenRecords.has(uniqueIdentifier)) {
      errors.push(
        `Duplicate record found within input data for fields { ${uniqueFields
          .map((field) => `${field}: ${record[field]}`)
          .join(", ")} }`
      );
      continue;
    }
    seenRecords.add(uniqueIdentifier);
    const query = {};
    uniqueFields.forEach((field) => {
      query[field] = record[field];
    });
    const duplicate = await collection.findOne(query);
    if (duplicate) {

      const errorMsg = uniqueFields.map((pipe) => `${duplicate[pipe]} in ${duplicate['departmentName']}`).join(", ");
      const fieldDetails = uniqueFields
        .map((field) => `${field}: ${duplicate[field] !== undefined ? duplicate[field] : "missing"}`)
        .join(", ");
      errors.push(
        `The following ${uniqueFields}(s) already exist in the database: ${errorMsg}`
      );
    }
  }
  if (errors.length > 0) {
    return { success: false, errors };
  }
  return { success: true, errors: [] };
}
async function validateMandatoryFields(formatted, mandatoryFields) {
  let errors = [];
  for (const record of formatted) {
    const missingFields = mandatoryFields
      .filter((field) => !record.hasOwnProperty(field) || record[field] === undefined)
      .map((field) => `${field}: missing`);
    if (missingFields.length > 0) {
      errors.push(`Record missing mandatory fields: { ${missingFields.join(", ")} }`);
    }
  }
  if (errors.length > 0) {
    return { success: false, errors };
  }
  return { success: true, errors: [] };
}
async function processSteelData(data, payload, assetName, collectionName, uniqueFields, callback) {
  let session;
  try {
    session = client.db("AGPTRIAL").client.startSession();
    session.startTransaction();
    const typeSchema = storesEditsSchema["Steel"][assetName];
    const [firstElement, ...otherElements] = data;
    if (firstElement?.formId !== payload.formId) {
      return callback({ status: 204, message: "Please Upload Valid File" });
    }
    const pipeNumbers = otherElements.map((item) => item[uniqueFields]).filter(Boolean);
    const lowerCasePipeNumbers = pipeNumbers.map((pipeNo) => String(pipeNo).toLowerCase());
    const upperCasePipeNumbers = pipeNumbers.map((pipeNo) => String(pipeNo).toUpperCase());
    const originalPipeNumbers = pipeNumbers.map(pipeNo => String(pipeNo));
    const uniquePipeNumbers = new Set(pipeNumbers);
    if (pipeNumbers.length !== uniquePipeNumbers.size) {
      await session.abortTransaction();
      session.endSession();
      return callback({
        status: 204,
        message: `Duplicate ${uniqueFields} found in the input data`,
      });
    }
    const db = client.db("AGPTRIAL");
    const existingPipes = await db
      .collection(collectionName)
      .find({
        [uniqueFields]: {
          $in: [...new Set([...lowerCasePipeNumbers, ...upperCasePipeNumbers, ...originalPipeNumbers])],
        },
      })
      .toArray();
    if (existingPipes.length > 0) {
      const errorMsg = existingPipes.map((pipe) => `${pipe[uniqueFields]} in ${pipe['departmentName']}`).join(", ");
      const existingPipeNos = existingPipes.map((pipe) => `${pipe[uniqueFields]}`).join(", ");
      await session.abortTransaction();
      session.endSession();
      return callback({
        status: 204,
        message: `The following ${uniqueFields}(s) already exist in the database: ${errorMsg}`,
        error: errorMsg,
      });
    }
    const specialCharacterRegex = /^[^a-zA-Z0-9]+$/;
    for (let pipeNo of pipeNumbers) {
      if (specialCharacterRegex.test(pipeNo)) {
        await session.abortTransaction();
        session.endSession();
        return callback({
          status: 204,
          message: `Invalid ${uniqueFields}: '${pipeNo}' contains only special characters.`,
        });
      }
    }
    let validationResult;
    await validateNonEmptyFields(otherElements, [uniqueFields], function (res) {
      validationResult = res;
    });
    if (validationResult) {
      await session.abortTransaction();
      session.endSession();
      return callback(validationResult);
    }
    const validationResults = validateData(otherElements, typeSchema, uniqueFields);
    if (validationResults !== "Success") {
      await session.abortTransaction();
      session.endSession();
      return callback({ status: 208, message: validationResults });
    }
    const assetsform = await db.collection("AssetsForm").findOne(
      { _id: ObjectId.createFromHexString(firstElement.formId) },
      { projection: { objectType: 1, name: 1, displayField: 1 } }
    );
    const user = await db.collection("Users").findOne({ username: payload.storeUserName });
    let vendorIds = null;
    if (user?.vendor?._id) {
      vendorIds = ObjectId.createFromHexString(user?.vendor?._id.toString());
    }
    const vendors = await db.collection("Vendors").findOne({ _id: vendorIds });
    for (let element of otherElements) {
      for (let key in element) {
        const field = typeSchema.find((f) => f.key === key);
        if (field) {
          switch (field.type) {
            case "Text":
            case "Alphabets":
              if (typeof element[key] !== "string") {
                element[key] = String(element[key]);
              }
              break;
            case "Number":
              if (typeof element[key] === "string" && element[key] === "") {
                element[key] = 1;
              } else if (typeof element[key] === "string" && !isNaN(element[key])) {
                element[key] = parseFloat(element[key], 10);
              } else if (isNaN(element[key])) {
                element[key] = 0;
              }
              break;
            case "Decimal":
              if (typeof element[key] === "string" && element[key] === "") {
                element[key] = 0.0;
              } else if (typeof element[key] === "string" && !isNaN(element[key])) {
                element[key] = parseFloat(element[key]);
              } else if (isNaN(element[key])) {
                element[key] = 0.0;
              }
              break;
            default:
              break;
          }
        }
      }
      const result = [];
      assetsform.displayField.forEach((item) => {
        if (element.hasOwnProperty(item.id)) {
          let obj = {};
          obj[item.label] = element[item.id] || null;
          result.push(obj);
        }
      });
      if (result.length > 0) {
        element["displayName"] = result;
      }
      if (user) {
        element["storeUser"] = { _id: user._id, username: user.username };
      }
      if (!element["Quantity"] || element["Quantity"] === "" || element["Quantity"] === 0) {
        element["Quantity"] = 1;
      }
      if (element["Length"]) {
        element["Length (m)"] = parseFloat(element["Length"]) || 1;
      }
      element["Vendor"] = "";
      if (vendors) {
        element["Vendor"] = vendors.name;
        element["VendorId"] = vendors._id;
      }
      element["formId"] = ObjectId.createFromHexString(firstElement.formId);
      element["Status"] = "New";
      element["formName"] = assetName;
      element["departmentName"] = payload.departmentName;
      element[uniqueFields] = element[uniqueFields]?.toString() || element[uniqueFields];
      element["departmentId"] = ObjectId.createFromHexString(payload.departmentId);
    }
    const formatted = mergeWithSchema(otherElements, records[collectionName]);
    await db.collection(collectionName).insertMany(formatted, { session });
    console.log("ttt");
    await session.commitTransaction();
    // await session.abortTransaction();
    session.endSession();
    callback({
      status: 200,
      message: "Data inserted successfully",
      insertedRows: formatted.length,
    });
  } catch (err) {
    if (session) {
      await session.abortTransaction();
      session.endSession();
    }
    return callback({
      status: 500,
      message: "Internal server error",
      error: err,
    });
  }
}
async function SteelPipe(data, payload, callback) {
  let response;
  try {
    await processSteelData(data, payload, "Pipe", "SteelPipe", "Pipe No", function (res) {
      response = res;
    });
    return callback(response);
  } catch (err) {
    return callback({ status: 500, message: "Internal server error", error: err });
  }
}
async function SteelCapStores(data, payload, callback) {
  let response;
  try {
    await processSteelData(data, payload, "Cap", "SteelCapStores", "Cap No", function (res) {
      response = res;
    });
    return callback(response);
  } catch (err) {
    return callback({ status: 500, message: "Internal server error", error: err });
  }
}
async function SteelTeeStores(data, payload, callback) {
  let response;
  try {
    await processSteelData(data, payload, "Tee", "SteelTeeStores", "Tee No", function (res) {
      response = res;
    });
    return callback(response);
  } catch (err) {
    return callback({ status: 500, message: "Internal server error", error: err });
  }
}
async function SteelValveStores(data, payload, callback) {
  let response;
  try {
    await processSteelData(data, payload, "Valve", "SteelValveStores", "ID", function (res) {
      response = res;
    });
    return callback(response);
  } catch (err) {
    return callback({ status: 500, message: "Internal server error", error: err });
  }
}
async function SteelBendStores(data, payload, callback) {
  let response;
  try {
    await processSteelData(data, payload, "Bend", "SteelBendStores", "Bend Number", function (res) {
      response = res;
    });
    return callback(response);
  } catch (err) {
    return callback({ status: 500, message: "Internal server error", error: err });
  }
}
async function SteelReducerStores(data, payload, callback) {
  let response;
  try {
    await processSteelData(data, payload, "Reducer", "SteelReducerStores", "Reducer Number", function (res) {
      response = res;
    });
    return callback(response);
  } catch (err) {
    return callback({ status: 500, message: "Internal server error", error: err });
  }
}
async function SteelElbowStores(data, payload, callback) {
  let response;
  try {
    await processSteelData(data, payload, "Elbow", "SteelElbowStores", "Elbow No", function (res) {
      response = res;
    });
    return callback(response);
  } catch (err) {
    return callback({ status: 500, message: "Internal server error", error: err });
  }
}
async function processMDPEData(
  data,
  payload,
  collectionName,
  schemaType,
  type,
  checkMandatory = true,
  checkDuplicate = true
) {
  let session;
  try {
    session = client.db("AGPTRIAL").client.startSession();
    session.startTransaction();
    const headers = Object.keys(data[0]);
    const formattedData = data.map((row) =>
      Object.fromEntries(headers.map((header) => [header, row[header]]))
    );
    const [firstElement, ...otherElements] = data;
    if (!client.topology || !client.topology.isConnected()) {
      await client.connect();
    }
    if (firstElement?.formId !== payload?.formId) {
      return { status: 204, message: "Please Upload Valid File" };
    }
    const db = client.db("AGPTRIAL");
    let assetsform = await db.collection("AssetsForm").findOne(
      { _id: ObjectId.createFromHexString(firstElement.formId) },
      { projection: { objectType: 1, name: 1, displayField: 1 } }
    );
    const user = await db.collection("Users").findOne({ username: payload.storeUserName });
    const typeSchema = storesEditsSchema["MDPE"][assetsform.name];
    const validationResults = validateData(otherElements, typeSchema);
    if (validationResults !== "Success") {
      await session.abortTransaction();
      session.endSession();
      return { status: 208, message: validationResults };
    }
    const nonEmptyRecords = otherElements.filter(item =>
      Object.values(item).some(value => String(value).trim() !== '')
    );

    otherElements.length = 0;
    otherElements.push(...nonEmptyRecords);
    if (checkDuplicate) {
      const uniqueFields =
        storesEditsSchema["Validation"]["MDPE"][assetsform.name]["Duplicate"];
      const uniqueCheck = await validateDocumentsForInsertion(
        collectionName,
        otherElements,
        uniqueFields
      );
      if (!uniqueCheck.success) {
        await session.abortTransaction();
        session.endSession();
        return { status: 210, message: uniqueCheck.errors };
      }
    }
    if (checkMandatory) {
      const mandatoryFields =
        storesEditsSchema["Validation"]["MDPE"][assetsform.name]["Mandatory"];
      const mandatoryCheck = await validateMandatoryFields(otherElements, mandatoryFields);
      if (!mandatoryCheck.success) {
        await session.abortTransaction();
        session.endSession();
        return { status: 209, message: mandatoryCheck.errors };
      }
    }
    const enrichResult = await enrichElements(
      otherElements,
      assetsform,
      payload,
      user,
      firstElement.formId,
      type,
      typeSchema
    );
    if (!enrichResult.success) {
      await session.abortTransaction();
      session.endSession();
      return { status: 204, message: enrichResult.errors || "Internal Server Error" };
    }
    const formatted = mergeWithSchema(otherElements, records[collectionName]);
    await db.collection(collectionName).insertMany(formatted, { session });
    await session.commitTransaction();
    session.endSession();
    return {
      status: 200,
      message: "Data inserted successfully",
      insertedRows: otherElements.length,
    };
  } catch (error) {
    if (session) {
      await session.abortTransaction();
      session.endSession();
    }
    return { status: 500, message: "Internal Server Error" };
  }
}
async function enrichElements(elements, assetsform, payload, user, formId, type, typeSchema) {
  if (!client.topology || !client.topology.isConnected()) {
    await client.connect();
  }
  const db = client.db("AGPTRIAL");
  let vendorIds;
  if (user?.vendor?._id) {
    vendorIds = ObjectId.createFromHexString(user?.vendor?._id.toString());
  }
  const vendors = await db.collection("Vendors").findOne({ _id: vendorIds });
  elements.forEach((element) => {
    Object.keys(element).forEach((key) => {
      const field = typeSchema.find((f) => f.key === key);
      if (field) {
        switch (field.type) {
          case "Text":
          case "Alphabets":
            if (typeof element[key] !== "string") {
              element[key] = String(element[key]);
            }
            break;
          case "Number":
            if (typeof element[key] === "string" && element[key] === "") {
              element[key] = 0;
            } else if (typeof element[key] === "string" && !isNaN(element[key])) {
              element[key] = parseFloat(element[key], 10);
            } else if (isNaN(element[key])) {
              element[key] = 0;
            }
            break;
          case "Decimal":
            if (typeof element[key] === "string" && element[key] === "") {
              element[key] = 0.0;
            } else if (typeof element[key] === "string" && !isNaN(element[key])) {
              element[key] = parseFloat(element[key]);
            } else if (isNaN(element[key])) {
              element[key] = 0.0;
            }
            break;
          default:
            break;
        }
      }
    });
    element["displayName"] = assetsform.displayField.map((item) => {
      return { [item.label]: element[item.id] || null };
    });
    element["storeUser"] = { username: payload.storeUserName };
    if (user) {
      element["storeUser"]._id = user._id;
    }
    element["Vendor"] = "";
    if (vendors) {
      element["Vendor"] = vendors.name;
      element["VendorId"] = vendors._id;
    }
    element["formId"] = ObjectId.createFromHexString(formId);
    element["departmentName"] = payload.departmentName;
    element["departmentId"] = ObjectId.createFromHexString(payload.departmentId);
    // if (element["Batch Number/ Lot No"]) {
    //   element["Batch Number/Lot No"] = element["Batch Number/ Lot No"];
    //   // delete element["Batch Number/ Lot No"];
    // }
    if (type === "CoilStores") {
      if (!element["Pipe Length"] || element["Pipe Length"] === "" || element["Pipe Length"] === 0) {
        element["Pipe Length"] = 1;
      }
      element["Coil Number/Batch Number"] = element["Coil Number/Batch Number"].toString();
      if (element["Diameter (mm)"]) {
        element["Diameter"] = element["Diameter (mm)"];
        // delete element["Diameter (mm)"];
      }
    } else if (type === "ElbowStores") {
      if (element["Diameter (mm)"]) {
        element["Diameter"] = element["Diameter (mm)"];
        // delete element["Diameter (mm)"];
      }
      if (!element["Quantity"] || element["Quantity"] === "" || element["Quantity"] === 0) {
        element["Quantity"] = 1;
      }
    } else {
      if (!element["Quantity"] || element["Quantity"] === "" || element["Quantity"] === 0) {
        element["Quantity"] = 1;
      }
    }
  });
  return { success: true };
}
async function MDPECoilStores(data, payload, callback) {
  const result = await processMDPEData(data, payload, "MDPECoilStores", "MDPECoil", "CoilStores", true, true);
  callback(result);
}
async function MDPEElbowStores(data, payload, callback) {
  const result = await processMDPEData(data, payload, "MDPEElbowStores", "MDPEElbow", "ElbowStores", false, false);
  callback(result);
}
async function MDPEReducerStores(data, payload, callback) {
  const result = await processMDPEData(data, payload, "MDPEReducerStores", "MDPEReducer", "ReducerStores", false, false);
  callback(result);
}
async function MDPECouplerStores(data, payload, callback) {
  const result = await processMDPEData(data, payload, "MDPECouplerStores", "MDPECoupler", "CouplerStores", false, false);
  callback(result);
}
async function MDPETeeStores(data, payload, callback) {
  const result = await processMDPEData(data, payload, "MDPETeeStores", "MDPETee", "TeeStores", false, false);
  callback(result);
}
async function MDPEEndCapStores(data, payload, callback) {
  const result = await processMDPEData(data, payload, "MDPEEndCapStores", "MDPEEndCap", "EndCapStores", false, false);
  callback(result);
}
async function MDPETransitionFittingStores(data, payload, callback) {
  const result = await processMDPEData(
    data,
    payload,
    "MDPETransitionFittingStores",
    "MDPETransitionFitting",
    "TransitionFittingStores",
    false,
    false
  );
  callback(result);
}
async function MDPEPEValveStores(data, payload, callback) {
  const result = await processMDPEData(data, payload, "MDPEPEValveStores", "MDPEPEValve", "PEValveStores", false, false);
  callback(result);
}
async function MDPEServiceRegulatorStores(data, payload, callback) {
  const result = await processMDPEData(
    data,
    payload,
    "MDPEServiceRegulatorStores",
    "MDPEServiceRegulator",
    "ServiceRegulatorStores",
    false,
    false
  );
  callback(result);
}
async function MDPEMRSStores(data, payload, callback) {
  const result = await processMDPEData(data, payload, "MDPEMRSStores", "MDPEMRS", "MRSStores", false, false);
  callback(result);
}
async function MDPEDRSStores(data, payload, callback) {
  const result = await processMDPEData(data, payload, "MDPEDRSStores", "MDPEDRS", "DRSStores", false, false);
  callback(result);
}
async function MDPECommercialMetersStores(data, payload, callback) {
  const result = await processMDPEData(
    data,
    payload,
    "MDPECommercialMetersStores",
    "MDPECommercialMeters",
    "CommercialMetersStores",
    false,
    false
  );
  callback(result);
}
async function MDPESaddleStores(data, payload, callback) {
  const result = await processMDPEData(
    data,
    payload,
    "MDPESaddleStores",
    "MDPESaddle",
    "SaddleStores",
    false,
    false
  );
  callback(result);
}
module.exports = {
  SteelPipe,
  SteelCapStores,
  SteelElbowStores,
  SteelTeeStores,
  SteelBendStores,
  SteelValveStores,
  SteelReducerStores,
  MDPECoilStores,
  MDPEElbowStores,
  MDPEReducerStores,
  MDPECouplerStores,
  MDPETeeStores,
  MDPEEndCapStores,
  MDPETransitionFittingStores,
  MDPEPEValveStores,
  MDPEServiceRegulatorStores,
  MDPECommercialMetersStores,
  MDPEDRSStores,
  MDPEMRSStores,
  MDPESaddleStores,
};
