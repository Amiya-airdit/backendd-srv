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
const { ObjectId } = require('bson');
const records = require('./StoreDetailRecord');
var commonFunc = require('../ExcelDownload/MainFiles/form');
const storesEditsSchema = require('./StoresEdits.json');


const validationFunctions = {
  Text: (value) => {
    if (value === null || value === undefined || value === '') return true;
    return true;
  },
  Decimal: (value) => {
    if (value === null || value === undefined || value === '') return true;
    const decimalPattern = /^-?\d+(\.\d+)?$/;
    return decimalPattern.test(value);
  },
  Number: (value) => {
    if (value === null || value === undefined || value === '') return true;
    if (typeof value === 'string' && /^\d+$/.test(value)) {
      value = Number(value);
    }
    return typeof value === 'number' && !isNaN(value);
  },
  Dropdown: (value, options) => {
    if (value === null || value === undefined || value === '') return true;
    return options.includes(value);
  },
  Alphabets: (value) => {
    if (value === null || value === undefined || value === '') return true;
    return /^[a-zA-Z\s]+$/.test(value);
  },
  Date: (value) => {
    if (value === null || value === undefined || value === '') return true;
    const date = new Date(value);
    if (isNaN(date.getTime())) {
      return false;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date <= today;
  }
};

async function validateNonEmptyFields(otherElements, mandatoryFields, callback) {
  const nonEmptyRecords = otherElements.filter(item =>
    Object.values(item).some(value => Boolean(value))
  );
  const missingMandatoryFields = nonEmptyRecords.filter(item =>
    mandatoryFields.some(field => !item[field] || item[field].trim() === '')
  );

  if (missingMandatoryFields.length > 0) {
    const missingCount = missingMandatoryFields.length;
    return callback({
      status: 209,
      message: [`Validation Error: ${missingCount} record(s) are missing ${mandatoryFields.toString()} field.`]
    });
  }

  return null;
}


function validateField(value, fieldType, options = []) {
  if (!validationFunctions[fieldType]) {
    return false;
  }
  return fieldType === 'Dropdown'
    ? validationFunctions[fieldType](value, options.map(option => option.key))
    : validationFunctions[fieldType](value);
}

function validateItem(item, schema) {
  const errors = [];

  schema.forEach(field => {
    const { key, type, options } = field;
    const value = item[key];

    if (value !== undefined && !validateField(value, type, options)) {
      errors.push(`Invalid value for "${key}": ${value} (Expected type: ${type})`);
    }
  });

  return errors;
}

function validateData(otherElements, schema) {
  const results = [];

  otherElements.forEach((item, index) => {
    const itemErrors = validateItem(item, schema);

    if (itemErrors.length > 0) {
      results.push({
        itemIndex: index + 1,
        errors: itemErrors
      });
    }
  });

  return results.length > 0 ? results : "Success";
}


async function SteelPipe(data, payload, callback) {
  const headers = Object.keys(data[0]);
  const formattedData = data.map(row => {
    const rowData = {};
    headers.forEach(header => {
      rowData[header] = row[header];
    });
    return rowData;
  });
  const [firstElement, ...otherElements] = data;
  const pipeNumbers = otherElements.map(item => item['Pipe No']).filter(Boolean);
  const uniquePipeNumbers = new Set(pipeNumbers);

  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: 'Please Upload Valid File' });
  }

  if (pipeNumbers.length !== uniquePipeNumbers.size) {
    return callback({ status: 204, message: "Duplicate Pipe No found in the input data" })
  }

  const specialCharacterRegex = /^[^a-zA-Z0-9]+$/;
  pipeNumbers.forEach(pipeNo => {
    if (specialCharacterRegex.test(pipeNo)) {
      console.log(`Invalid Pipe No: '${pipeNo}' contains only special characters.`);
      return callback({ status: 204, message: `Invalid Pipe No: '${pipeNo}' contains only special characters.` })
    }
  });
  const existingPipes = await client
    .db("AGPTRIAL")
    .collection("SteelPipe")
    .find({ 'Pipe No': { $in: pipeNumbers } })
    .toArray();

  if (existingPipes.length > 0) {
    const existingPipeNos = existingPipes.map(pipe => pipe['Pipe No']).join(', ');
    return callback({ status: 204, message: `The following Pipe No(s) already exist in the database: ${existingPipeNos}` })
  }

  const mandatoryFields = ['Pipe No'];

  const validationResult = await validateNonEmptyFields(otherElements, mandatoryFields, callback);
  if (validationResult) return validationResult;


  // Example of inserting data into the database
  var assetsform = await client.db("AGPTRIAL").collection("AssetsForm").find({ _id: ObjectId.createFromHexString(commonFunc.forms.Pipe.formId) }, {
    projection: {
      objectType: 1, name: 1, displayField: 1
    }
  }).toArray();
  assetsform = assetsform[0];
  const result = [];
  const user = await client.db("AGPTRIAL").collection('Users').findOne({ 'username': payload.storeUserName });
  let vendors = await client.db("AGPTRIAL").collection('Vendors').findOne({ '_id': user.vendor._id });

  const typeSchema = storesEditsSchema['Steel']["Pipe"];

  const validationResults = validateData(otherElements, typeSchema);
  console.log(JSON.stringify(validationResults, null, 2));
  if (validationResults !== "Success") {
    // return callback({ status: 400, message: "Duplicate Cap No found in the input data" })
    return callback({ status: 208, message: validationResults })
  }
  otherElements.forEach(async (element) => {
    const result = [];
    // Iterate through the displayField array to match and build displayName
    assetsform.displayField.forEach(item => {
      if (element.hasOwnProperty(item.id)) {
        let obj = {};
        obj[item.label] = element[item.id] || null; // Ensure undefined values are set to null
        result.push(obj);
      }
    });

    // Add displayName as a property of the current element
    if (result.length > 0) {
      element['displayName'] = result; // Add displayName to the element
    }
    if (element['Length']) {
      element['Length (m)'] = element['Length'] || 0;
    } else {
      element['Length (m)'] = 0;
    }
    if (payload.storeUserName) {
      element['storeUser'] = { 'username': payload.storeUserName, "username": user.name };
      if (user) {
        element['storeUser'] = { '_id': user._id, "username": user.name };
      }
    }
    if (payload.VendorName) {
      element['Vendor'] = { 'VendorName': payload.VendorName };
    }
    if (vendors) {
      element['Vendor'] = vendors.name;
      element['VendorId'] = vendors._id;
    }
    element['formId'] = ObjectId.createFromHexString(firstElement.formId);
    element['Status'] = 'New';
    element['formName'] = "Pipe"
    element['Pipe No'] = element['Pipe No'].toString();
    element['departmentName'] = payload.departmentName;
    element['departmentId'] = ObjectId.createFromHexString(payload.departmentId)

  });
  const formatted = mergeWithSchema(otherElements, records.SteelPipe)
  await client.db("AGPTRIAL").collection('SteelPipe').insertMany(formatted);
  callback({ status: 200, message: 'Data inserted successfully', insertedRows: (formattedData.length) - 1 });

}


async function SteelCapStores(data, payload, callback) {
  const headers = Object.keys(data[0]);
  const formattedData = data.map(row => {
    const rowData = {};
    headers.forEach(header => {
      rowData[header] = row[header];
    });
    return rowData;
  });
  const [firstElement, ...otherElements] = data;
  const pipeNumbers = otherElements.map(item => item['Cap No']).filter(Boolean);
  const uniquePipeNumbers = new Set(pipeNumbers);
  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: 'Please Upload Valid File' });
  }

  if (pipeNumbers.length !== uniquePipeNumbers.size) {
    return callback({ status: 204, message: "Duplicate Cap No found in the input data" })
  }

  const mandatoryFields = ['Cap No'];

  const validationResult = await validateNonEmptyFields(otherElements, mandatoryFields, callback);
  if (validationResult) return validationResult;

  const specialCharacterRegex = /^[^a-zA-Z0-9]+$/;
  pipeNumbers.forEach(pipeNo => {
    if (specialCharacterRegex.test(pipeNo)) {
      console.log(`Invalid Cap No: '${pipeNo}' contains only special characters.`);
      return callback({ status: 204, message: `Invalid Cap No: '${pipeNo}' contains only special characters.` })
    }
  });

  var assetsform = await client.db("AGPTRIAL").collection("AssetsForm").find({ _id: ObjectId.createFromHexString(firstElement.formId) }, {
    projection: {
      objectType: 1, name: 1, displayField: 1
    }
  }).toArray();
  assetsform = assetsform[0];


  const existingPipes = await client
    .db("AGPTRIAL")
    .collection("SteelCapStores")
    .find({ 'Cap No': { $in: pipeNumbers } })
    .toArray();

  if (existingPipes.length > 0) {
    const existingPipeNos = existingPipes.map(pipe => pipe['Cap No']).join(', ');
    return callback({ status: 204, message: `The following Cap No(s) already exist in the database: ${existingPipeNos}` })
  }


  const user = await client.db("AGPTRIAL").collection('Users').findOne({ 'username': payload.storeUserName });
  let vendors = await client.db("AGPTRIAL").collection('Vendors').findOne({ '_id': user.vendor._id });
  const result = [];
  const typeSchema = storesEditsSchema['Steel']["Cap"] || storesEditsSchema['Steel']["Caps"];

  const validationResults = validateData(otherElements, typeSchema);
  console.log(JSON.stringify(validationResults, null, 2));
  if (validationResults !== "Success") {
    // return callback({ status: 400, message: "Duplicate Cap No found in the input data" })
    return callback({ status: 208, message: validationResults })
  }
  otherElements.forEach(async (element) => {
    const result = [];

    // Iterate through the displayField array to match and build displayName
    assetsform.displayField.forEach(item => {
      if (element.hasOwnProperty(item.id)) {
        let obj = {};
        obj[item.label] = element[item.id] || null; // Ensure undefined values are set to null
        result.push(obj);
      }
    });

    // Add displayName as a property of the current element
    if (result.length > 0) {
      element['displayName'] = result; // Add displayName to the element
    }
    if (payload.storeUserName) {
      element['storeUser'] = { 'username': payload.storeUserName, "username": user.name };
      if (user) {
        element['storeUser'] = { '_id': user._id };
      }
    }
    if (payload.VendorName) {
      element['Vendor'] = { 'VendorName': payload.VendorName };
    }
    if (vendors) {
      element['Vendor'] = vendors.name;
      element['VendorId'] = vendors._id;
    }
    element['formId'] = ObjectId.createFromHexString(firstElement.formId);
    element['departmentName'] = payload.departmentName;
    element['Cap No'] = element['Cap No'].toString();
    element['departmentId'] = ObjectId.createFromHexString(payload.departmentId)
    if (!element['Quantity'] || element['Quantity'] === '' || element['Quantity'] === 0) {
      element['Quantity'] = 1;
    }

  });
  const formatted = mergeWithSchema(otherElements, records.SteelCapStores)
  await client.db("AGPTRIAL").collection('SteelCapStores').insertMany(formatted);
  callback({ status: 200, message: 'Data inserted successfully', insertedRows: (formattedData.length) - 1 });

}

async function SteelElbowStores(data, payload, callback) {
  const headers = Object.keys(data[0]);
  const formattedData = data.map(row => {
    const rowData = {};
    headers.forEach(header => {
      rowData[header] = row[header];
    });
    return rowData;
  });
  const [firstElement, ...otherElements] = data;
  const pipeNumbers = otherElements.map(item => item['Elbow No']).filter(Boolean);
  const uniquePipeNumbers = new Set(pipeNumbers);
  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: 'Please Upload Valid File' });
  }

  if (pipeNumbers.length !== uniquePipeNumbers.size) {
    return callback({ status: 204, message: "Duplicate Elbow No found in the input data" })
  }

  const mandatoryFields = ['Elbow No'];
  const validationResult = await validateNonEmptyFields(otherElements, mandatoryFields, callback);
  if (validationResult) return validationResult;

  const specialCharacterRegex = /^[^a-zA-Z0-9]+$/;
  pipeNumbers.forEach(pipeNo => {
    if (specialCharacterRegex.test(pipeNo)) {
      console.log(`Invalid Elbow No: '${pipeNo}' contains only special characters.`);
      return callback({ status: 204, message: `Invalid Elbow No: '${pipeNo}' contains only special characters.` })
    }
  });

  var assetsform = await client.db("AGPTRIAL").collection("AssetsForm").find({ _id: ObjectId.createFromHexString(firstElement.formId) }, {
    projection: {
      objectType: 1, name: 1, displayField: 1
    }
  }).toArray();
  assetsform = assetsform[0];


  const existingPipes = await client
    .db("AGPTRIAL")
    .collection("SteelElbowStores")
    .find({ 'Elbow No': { $in: pipeNumbers } })
    .toArray();

  if (existingPipes.length > 0) {
    const existingPipeNos = existingPipes.map(pipe => pipe['Elbow No']).join(', ');
    return callback({ status: 204, message: `The following Elbow No(s) already exist in the database: ${existingPipeNos}` })
  }


  const user = await client.db("AGPTRIAL").collection('Users').findOne({ 'username': payload.storeUserName });
  let vendors = await client.db("AGPTRIAL").collection('Vendors').findOne({ '_id': user.vendor._id });
  const result = [];
  const typeSchema = storesEditsSchema['Steel']["Elbow"];

  const validationResults = validateData(otherElements, typeSchema);
  console.log(JSON.stringify(validationResults, null, 2));
  if (validationResults !== "Success") {
    // return callback({ status: 400, message: "Duplicate Cap No found in the input data" })
    return callback({ status: 208, message: validationResults })
  }
  otherElements.forEach((element) => {
    const result = [];
    // Iterate through the displayField array to match and build displayName
    assetsform.displayField.forEach(item => {
      if (element.hasOwnProperty(item.id)) {
        let obj = {};
        obj[item.label] = element[item.id] || null; // Ensure undefined values are set to null
        result.push(obj);
      }
    });

    // Add displayName as a property of the current element
    if (result.length > 0) {
      element['displayName'] = result; // Add displayName to the element
    }
    if (payload.storeUserName) {
      element['storeUser'] = { 'username': payload.storeUserName, "username": user.name };
      if (user) {
        element['storeUser'] = { '_id': user._id };
      }
    }
    if (payload.VendorName) {
      element['Vendor'] = { 'VendorName': payload.VendorName };
    }
    if (vendors) {
      element['Vendor'] = vendors.name;
      element['VendorId'] = vendors._id;
    }
    element['formId'] = ObjectId.createFromHexString(firstElement.formId);
    element['departmentName'] = payload.departmentName;
    element['Elbow No'] = element['Elbow No'].toString();
    element['departmentId'] = ObjectId.createFromHexString(payload.departmentId)
    if (!element['Quantity'] || element['Quantity'] === '' || element['Quantity'] === 0) {
      element['Quantity'] = 1;
    }

  });
  const formatted = mergeWithSchema(otherElements, records.SteelElbowStores)
  await client.db("AGPTRIAL").collection('SteelElbowStores').insertMany(formatted);
  callback({ status: 200, message: 'Data inserted successfully', insertedRows: parseInt(formattedData.length) - 1 });

}

async function SteelTeeStores(data, payload, callback) {
  const headers = Object.keys(data[0]);
  const formattedData = data.map(row => {
    const rowData = {};
    headers.forEach(header => {
      rowData[header] = row[header];
    });
    return rowData;
  });
  const [firstElement, ...otherElements] = data;
  const pipeNumbers = otherElements.map(item => item['Tee No']).filter(Boolean);
  const uniquePipeNumbers = new Set(pipeNumbers);

  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: 'Please Upload Valid File' });
  }

  if (pipeNumbers.length !== uniquePipeNumbers.size) {
    return callback({ status: 204, message: "Duplicate Tee No found in the input data" })
  }

  const specialCharacterRegex = /^[^a-zA-Z0-9]+$/;
  pipeNumbers.forEach(pipeNo => {
    if (specialCharacterRegex.test(pipeNo)) {
      console.log(`Invalid Tee No: '${pipeNo}' contains only special characters.`);
      return callback({ status: 204, message: `Invalid Tee No: '${pipeNo}' contains only special characters.` })
    }
  });

  var assetsform = await client.db("AGPTRIAL").collection("AssetsForm").find({ _id: ObjectId.createFromHexString(firstElement.formId) }, {
    projection: {
      objectType: 1, name: 1, displayField: 1
    }
  }).toArray();
  assetsform = assetsform[0];


  const existingPipes = await client
    .db("AGPTRIAL")
    .collection("SteelTeeStores")
    .find({ 'Tee No': { $in: pipeNumbers } })
    .toArray();

  if (existingPipes.length > 0) {
    const existingPipeNos = existingPipes.map(pipe => pipe['Tee No']).join(', ');
    return callback({ status: 204, message: `The following Tee No(s) already exist in the database: ${existingPipeNos}` })
  }

  const mandatoryFields = ['Tee No'];

  const validationResult = await validateNonEmptyFields(otherElements, mandatoryFields, callback);
  if (validationResult) return validationResult;

  const user = await client.db("AGPTRIAL").collection('Users').findOne({ 'username': payload.storeUserName });
  let vendors = await client.db("AGPTRIAL").collection('Vendors').findOne({ '_id': user.vendor._id });
  const result = [];
  const typeSchema = storesEditsSchema['Steel']["Tee"];
  const validationResults = validateData(otherElements, typeSchema);
  console.log(JSON.stringify(validationResults, null, 2));
  if (validationResults !== "Success") {
    return callback({ status: 208, message: validationResults })
  }
  otherElements.forEach((element) => {
    const result = [];

    // Iterate through the displayField array to match and build displayName
    assetsform.displayField.forEach(item => {
      if (element.hasOwnProperty(item.id)) {
        let obj = {};
        obj[item.label] = element[item.id] || null; // Ensure undefined values are set to null
        result.push(obj);
      }
    });

    // Add displayName as a property of the current element
    if (result.length > 0) {
      element['displayName'] = result; // Add displayName to the element
    }
    if (payload.storeUserName) {
      element['storeUser'] = { 'username': payload.storeUserName, "username": user.name };
      if (user) {
        element['storeUser'] = { '_id': user._id };
      }
    }
    if (payload.VendorName) {
      element['Vendor'] = { 'VendorName': payload.VendorName };
    }
    if (vendors) {
      element['Vendor'] = vendors.name;
      element['VendorId'] = vendors._id;
    }
    element['formId'] = ObjectId.createFromHexString(firstElement.formId);
    element['departmentName'] = payload.departmentName;
    element['Tee No'] = element['Tee No'].toString();
    element['departmentId'] = ObjectId.createFromHexString(payload.departmentId)
    if (!element['Quantity'] || element['Quantity'] === '' || element['Quantity'] === 0) {
      element['Quantity'] = 1;
    }

  });
  const formatted = mergeWithSchema(otherElements, records.SteelTeeStores)
  await client.db("AGPTRIAL").collection('SteelTeeStores').insertMany(formatted);
  callback({ status: 200, message: 'Data inserted successfully', insertedRows: (formattedData.length) - 1 });

}


async function SteelBendStores(data, payload, callback) {
  const headers = Object.keys(data[0]);
  const formattedData = data.map(row => {
    const rowData = {};
    headers.forEach(header => {
      rowData[header] = row[header];
    });
    return rowData;
  });
  const [firstElement, ...otherElements] = data;
  const pipeNumbers = otherElements.map(item => item['Bend Number']).filter(Boolean);
  const uniquePipeNumbers = new Set(pipeNumbers);
  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: 'Please Upload Valid File' });
  }

  if (pipeNumbers.length !== uniquePipeNumbers.size) {
    return callback({ status: 204, message: "Duplicate Bend Number found in the input data" })
  }

  const specialCharacterRegex = /^[^a-zA-Z0-9]+$/;
  pipeNumbers.forEach(pipeNo => {
    if (specialCharacterRegex.test(pipeNo)) {
      console.log(`Invalid Bend Number: '${pipeNo}' contains only special characters.`);
      return callback({ status: 204, message: `Invalid Bend Number: '${pipeNo}' contains only special characters.` })
    }
  });

  var assetsform = await client.db("AGPTRIAL").collection("AssetsForm").find({ _id: ObjectId.createFromHexString(firstElement.formId) }, {
    projection: {
      objectType: 1, name: 1, displayField: 1
    }
  }).toArray();
  assetsform = assetsform[0];


  const existingPipes = await client
    .db("AGPTRIAL")
    .collection("SteelBendStores")
    .find({ 'Bend Number': { $in: pipeNumbers } })
    .toArray();

  if (existingPipes.length > 0) {
    const existingPipeNos = existingPipes.map(pipe => pipe['Bend Number']).join(', ');
    return callback({ status: 204, message: `The following Bend Number(s) already exist in the database: ${existingPipeNos}` })
  }

  const mandatoryFields = ['Bend Number'];

  const validationResult = await validateNonEmptyFields(otherElements, mandatoryFields, callback);
  if (validationResult) return validationResult;


  const user = await client.db("AGPTRIAL").collection('Users').findOne({ 'username': payload.storeUserName });
  let vendors = await client.db("AGPTRIAL").collection('Vendors').findOne({ '_id': user.vendor._id });
  const result = [];

  const typeSchema = storesEditsSchema['Steel']["Bend"];

  const validationResults = validateData(otherElements, typeSchema);
  console.log(JSON.stringify(validationResults, null, 2));
  if (validationResults !== "Success") {
    return callback({ status: 208, message: validationResults })
  }
  otherElements.forEach((element) => {
    const result = [];

    // Iterate through the displayField array to match and build displayName
    assetsform.displayField.forEach(item => {
      if (element.hasOwnProperty(item.id)) {
        let obj = {};
        obj[item.label] = element[item.id] || null; // Ensure undefined values are set to null
        result.push(obj);
      }
    });

    // Add displayName as a property of the current element
    if (result.length > 0) {
      element['displayName'] = result; // Add displayName to the element
    }
    if (payload.storeUserName) {
      element['storeUser'] = { 'username': payload.storeUserName, "username": user.name };
      if (user) {
        element['storeUser'] = { '_id': user._id };
      }
    }
    if (payload.VendorName) {
      element['Vendor'] = { 'VendorName': payload.VendorName };
    }
    if (vendors) {
      element['Vendor'] = vendors.name;
      element['VendorId'] = vendors._id;
    }
    element['formId'] = ObjectId.createFromHexString(firstElement.formId);
    element['departmentName'] = payload.departmentName;
    element['Bend Number'] = element['Bend Number'].toString();
    element['departmentId'] = ObjectId.createFromHexString(payload.departmentId)
    if (!element['Quantity'] || element['Quantity'] === '' || element['Quantity'] === 0) {
      element['Quantity'] = 1;
    }

  });
  const formatted = mergeWithSchema(otherElements, records.SteelBendStores)
  await client.db("AGPTRIAL").collection('SteelBendStores').insertMany(formatted);
  callback({ status: 200, message: 'Data inserted successfully', insertedRows: (formattedData.length) - 1 });

}

async function SteelValveStores(data, payload, callback) {
  const headers = Object.keys(data[0]);
  const formattedData = data.map(row => {
    const rowData = {};
    headers.forEach(header => {
      rowData[header] = row[header];
    });
    return rowData;
  });
  const [firstElement, ...otherElements] = data;
  const pipeNumbers = otherElements.map(item => item['ID']).filter(Boolean);
  const uniquePipeNumbers = new Set(pipeNumbers);

  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: 'Please Upload Valid File' });
  }

  if (pipeNumbers.length !== uniquePipeNumbers.size) {
    return callback({ status: 204, message: "Duplicate ID found in the input data" })
  }

  const specialCharacterRegex = /^[^a-zA-Z0-9]+$/;
  pipeNumbers.forEach(pipeNo => {
    if (specialCharacterRegex.test(pipeNo)) {
      console.log(`Invalid ID No: '${pipeNo}' contains only special characters.`);
      return callback({ status: 204, message: `Invalid Id No: '${pipeNo}' contains only special characters.` })
    }
  });

  var assetsform = await client.db("AGPTRIAL").collection("AssetsForm").find({ _id: ObjectId.createFromHexString(firstElement.formId) }, {
    projection: {
      objectType: 1, name: 1, displayField: 1
    }
  }).toArray();
  assetsform = assetsform[0];


  const existingPipes = await client
    .db("AGPTRIAL")
    .collection("SteelValveStores")
    .find({ 'ID': { $in: pipeNumbers } })
    .toArray();

  if (existingPipes.length > 0) {
    const existingPipeNos = existingPipes.map(pipe => pipe['ID']).join(', ');
    return callback({ status: 204, message: `The following ID(s) already exist in the database: ${existingPipeNos}` })
  }

  const mandatoryFields = ['ID'];
  const validationResult = await validateNonEmptyFields(otherElements, mandatoryFields, callback);
  if (validationResult) return validationResult;


  const user = await client.db("AGPTRIAL").collection('Users').findOne({ 'username': payload.storeUserName });
  let vendors = await client.db("AGPTRIAL").collection('Vendors').findOne({ '_id': user.vendor._id });
  const result = [];
  const typeSchema = storesEditsSchema['Steel']["Valve"];
  const validationResults = validateData(otherElements, typeSchema);
  console.log(JSON.stringify(validationResults, null, 2));
  if (validationResults !== "Success") {
    return callback({ status: 208, message: validationResults })
  }
  otherElements.forEach((element) => {
    const result = [];

    // Iterate through the displayField array to match and build displayName
    assetsform.displayField.forEach(item => {
      if (element.hasOwnProperty(item.id)) {
        let obj = {};
        obj[item.label] = element[item.id] || null; // Ensure undefined values are set to null
        result.push(obj);
      }
    });

    // Add displayName as a property of the current element
    if (result.length > 0) {
      element['displayName'] = result; // Add displayName to the element
    }
    if (payload.storeUserName) {
      element['storeUser'] = { 'username': payload.storeUserName, "username": user.name };
      if (user) {
        element['storeUser'] = { '_id': user._id };
      }
    }
    if (payload.VendorName) {
      element['Vendor'] = { 'VendorName': payload.VendorName };
    }
    if (vendors) {
      element['Vendor'] = vendors.name;
      element['VendorId'] = vendors._id;
    }
    element['formId'] = ObjectId.createFromHexString(firstElement.formId);
    element['departmentName'] = payload.departmentName;
    element['ID'] = element['ID'].toString();
    element['departmentId'] = ObjectId.createFromHexString(payload.departmentId);
    if (!element['Quantity'] || element['Quantity'] === '' || element['Quantity'] === 0) {
      element['Quantity'] = 1;
    }

  });
  const formatted = mergeWithSchema(otherElements, records.SteelValveStores)
  await client.db("AGPTRIAL").collection('SteelValveStores').insertMany(formatted);
  callback({ status: 200, message: 'Data inserted successfully', insertedRows: (formattedData.length) - 1 });

}

async function SteelReducerStores(data, payload, callback) {
  const headers = Object.keys(data[0]);
  const formattedData = data.map(row => {
    const rowData = {};
    headers.forEach(header => {
      rowData[header] = row[header];
    });
    return rowData;
  });
  const [firstElement, ...otherElements] = data;
  const pipeNumbers = otherElements.map(item => item['Reducer Number']).filter(Boolean);
  const uniquePipeNumbers = new Set(pipeNumbers);
  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: 'Please Upload Valid File' });
  }

  if (pipeNumbers.length !== uniquePipeNumbers.size) {
    return callback({ status: 204, message: "Duplicate Reducer Number found in the input data" })
  }

  const specialCharacterRegex = /^[^a-zA-Z0-9]+$/;
  pipeNumbers.forEach(pipeNo => {
    if (specialCharacterRegex.test(pipeNo)) {
      console.log(`Invalid Reducer Number: '${pipeNo}' contains only special characters.`);
      return callback({ status: 204, message: `Invalid Reducer Number: '${pipeNo}' contains only special characters.` })
    }
  });

  var assetsform = await client.db("AGPTRIAL").collection("AssetsForm").find({ _id: ObjectId.createFromHexString(firstElement.formId) }, {
    projection: {
      objectType: 1, name: 1, displayField: 1
    }
  }).toArray();
  assetsform = assetsform[0];


  const existingPipes = await client
    .db("AGPTRIAL")
    .collection("SteelReducerStores")
    .find({ 'Reducer Number': { $in: pipeNumbers } })
    .toArray();

  if (existingPipes.length > 0) {
    const existingPipeNos = existingPipes.map(pipe => pipe['Reducer Number']).join(', ');
    return callback({ status: 204, message: `The following Reducer Number(s) already exist in the database: ${existingPipeNos}` })
  }

  const mandatoryFields = ['Reducer Number'];

  const validationResult = await validateNonEmptyFields(otherElements, mandatoryFields, callback);
  if (validationResult) return validationResult;

  const user = await client.db("AGPTRIAL").collection('Users').findOne({ 'username': payload.storeUserName });
  let vendors = await client.db("AGPTRIAL").collection('Vendors').findOne({ '_id': user.vendor._id });
  const result = [];
  const typeSchema = storesEditsSchema['Steel']["Reducer"];
  const validationResults = validateData(otherElements, typeSchema);
  console.log(JSON.stringify(validationResults, null, 2));
  if (validationResults !== "Success") {
    return callback({ status: 208, message: validationResults })
  }
  otherElements.forEach((element) => {
    const result = [];

    // Iterate through the displayField array to match and build displayName
    assetsform.displayField.forEach(item => {
      if (element.hasOwnProperty(item.id)) {
        let obj = {};
        obj[item.label] = element[item.id] || null; // Ensure undefined values are set to null
        result.push(obj);
      }
    });

    // Add displayName as a property of the current element
    if (result.length > 0) {
      element['displayName'] = result;
    }
    if (payload.storeUserName) {
      element['storeUser'] = { 'username': payload.storeUserName, "username": user.name };

      if (user) {
        element['storeUser'] = { '_id': user._id };
      }
    }
    if (payload.VendorName) {
      element['Vendor'] = { 'VendorName': payload.VendorName };
    }
    if (vendors) {
      element['Vendor'] = vendors.name;
      element['VendorId'] = vendors._id;
    }
    element['formId'] = ObjectId.createFromHexString(firstElement.formId);
    element['departmentName'] = payload.departmentName;
    element['Reducer Number'] = element['Reducer Number'].toString();
    element['departmentId'] = ObjectId.createFromHexString(payload.departmentId)
    if (!element['Quantity'] || element['Quantity'] === '' || element['Quantity'] === 0) {
      element['Quantity'] = 1;
    }

  });
  const formatted = mergeWithSchema(otherElements, records.SteelReducerStores)
  await client.db("AGPTRIAL").collection('SteelReducerStores').insertMany(formatted);
  callback({ status: 200, message: 'Data inserted successfully', insertedRows: (formattedData.length) - 1 });

}

function enrichElements(elements, assetsform, payload, user, formId, type) {

  elements.forEach(element => {

    // Add display fields
    element['displayName'] = assetsform.displayField.map(item => {
      return { [item.label]: element[item.id] || null };
    });

    // Set store user info
    element['storeUser'] = { username: payload.storeUserName };
    if (user) element['storeUser']._id = user._id;

    // Set vendor and department information
    if (payload.VendorName) element['Vendor'] = { VendorName: payload.VendorName };
    element['formId'] = ObjectId.createFromHexString(formId);
    element['departmentName'] = payload.departmentName;
    element['departmentId'] = ObjectId.createFromHexString(payload.departmentId);

    // Type-specific conditions
    if (element['Batch Number/ Lot No']) {
      element['Batch Number/Lot No'] = element['Batch Number/ Lot No'];
      delete element['Batch Number/ Lot No'];
    }

    if (type === "CoilStores") {
      if (!element['Pipe Length'] || element['Pipe Length'] === '' || element['Pipe Length'] === 0) {
        element['Pipe Length'] = 1;
      }
      element['Coil Number/Batch Number'] = element['Coil Number/Batch Number'].toString();
      if (element['Diameter (mm)']) {
        element['Diameter'] = element['Diameter (mm)'];
        delete element['Diameter (mm)']
      }
    }
    else if (type === "ElbowStores") {
      if (element['Diameter (mm)']) {
        element['Diameter'] = element['Diameter (mm)'];
        delete element['Diameter (mm)'];
      }
      if (!element['Quantity'] || element['Quantity'] === '' || element['Quantity'] === 0) {
        element['Quantity'] = 1;
      }
    } else {
      if (!element['Quantity'] || element['Quantity'] === '' || element['Quantity'] === 0) {
        element['Quantity'] = 1;
      }
    }
  });

  return { success: true };
}

async function processMDPEData(data, payload, collectionName, schemaType, type, checkMandatory = true, checkDuplicate = true) {
  try {
    const headers = Object.keys(data[0]);
    const formattedData = data.map(row => Object.fromEntries(headers.map(header => [header, row[header]])));
    const [firstElement, ...otherElements] = data;

    // Fetch the assets form metadata
    let assetsform = await client.db("AGPTRIAL").collection("AssetsForm").findOne(
      { _id: ObjectId.createFromHexString(firstElement.formId) },
      { projection: { objectType: 1, name: 1, displayField: 1 } }
    );

    // Fetch user information
    const user = await client.db("AGPTRIAL").collection("Users").findOne({ username: payload.storeUserName });

    // Validate data against schema
    const typeSchema = storesEditsSchema['MDPE'][assetsform.name];
    const validationResults = validateData(otherElements, typeSchema);
    if (validationResults !== "Success") return { status: 208, message: validationResults };

    // Conditionally check for duplicates based on the parameter
    if (checkDuplicate) {
      const uniqueFields = storesEditsSchema['Validation']["MDPE"][assetsform.name]['Duplicate'];
      const uniqueCheck = await validateDocumentsForInsertion(collectionName, otherElements, uniqueFields);
      if (!uniqueCheck.success) return { status: 209, message: uniqueCheck.errors };
    }

    // Conditionally check for mandatory fields based on the parameter
    if (checkMandatory) {
      const mandatoryFields = storesEditsSchema['Validation']["MDPE"][assetsform.name]['Mandatory'];
      const mandatoryCheck = await validateMandatoryFields(otherElements, mandatoryFields);
      if (!mandatoryCheck.success) return { status: 209, message: mandatoryCheck.errors };
    }

    // Process and enrich each element with type-specific conditions
    const enrichResult = enrichElements(otherElements, assetsform, payload, user, firstElement.formId, type);
    if (!enrichResult.success) {
      return { status: 204, message: enrichResult.errors }; // Stop processing and return error if formId mismatch
    }

    // Merge with schema and insert the data into the collection
    const formatted = mergeWithSchema(otherElements, records[collectionName]);
    await client.db("AGPTRIAL").collection(collectionName).insertMany(formatted);
    return { status: 200, message: 'Data inserted successfully', insertedRows: formattedData.length - 1 };

  } catch (error) {
    console.error("Error processing data:", error);
    return { status: 500, message: "An error occurred while processing the data." };
  }
}



// Usage for different data types
async function MDPECoilStores(data, payload, callback) {

  const [firstElement, ...otherElements] = data;

  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: "Please Upload Valid File" });
  }
  const result = await processMDPEData(data, payload, "MDPECoilStores", "MDPECoil", "CoilStores", true, true); // Enable or disable checks as needed
  callback(result);
}

async function MDPEElbowStores(data, payload, callback) {
  const [firstElement, ...otherElements] = data;

  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: "Please Upload Valid File" });
  }
  const result = await processMDPEData(data, payload, "MDPEElbowStores", "MDPEElbow", "ElbowStores", false, false); // Enable or disable checks as needed
  callback(result);
}

async function MDPEReducerStores(data, payload, callback) {
  const [firstElement, ...otherElements] = data;

  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: "Please Upload Valid File" });
  }
  const result = await processMDPEData(data, payload, "MDPEReducerStores", "MDPEReducer", "ReducerStores", false, false); // Enable or disable checks as needed
  callback(result);
}

async function MDPECouplerStores(data, payload, callback) {
  const [firstElement, ...otherElements] = data;

  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: "Please Upload Valid File" });
  }
  const result = await processMDPEData(data, payload, "MDPECouplerStores", "MDPECoupler", "CouplerStores", false, false); // Enable or disable checks as needed
  callback(result);
}

async function MDPETeeStores(data, payload, callback) {
  const [firstElement, ...otherElements] = data;

  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: "Please Upload Valid File" });
  }
  const result = await processMDPEData(data, payload, "MDPETeeStores", "MDPETee", "TeeStores", false, false); // Enable or disable checks as needed
  callback(result);
}

async function MDPEEndCapStores(data, payload, callback) {
  const [firstElement, ...otherElements] = data;

  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: "Please Upload Valid File" });
  }
  const result = await processMDPEData(data, payload, "MDPEEndCapStores", "MDPEEndCap", "EndCapStores", false, false); // Enable or disable checks as needed
  callback(result);
}

async function MDPETransitionFittingStores(data, payload, callback) {
  const [firstElement, ...otherElements] = data;

  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: "Please Upload Valid File" });
  }
  const result = await processMDPEData(data, payload, "MDPETransitionFittingStores", "MDPETransitionFitting", "TransitionFittingStores", false, false); // Enable or disable checks as needed
  callback(result);
}

async function MDPEPEValveStores(data, payload, callback) {
  const [firstElement, ...otherElements] = data;

  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: "Please Upload Valid File" });
  }
  const result = await processMDPEData(data, payload, "MDPEPEValveStores", "MDPEPEValve", "PEValveStores", false, false); // Enable or disable checks as needed
  callback(result);
}

async function MDPEServiceRegulatorStores(data, payload, callback) {
  const [firstElement, ...otherElements] = data;

  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: "Please Upload Valid File" });
  }
  const result = await processMDPEData(data, payload, "MDPEServiceRegulatorStores", "MDPEServiceRegulator", "ServiceRegulatorStores", false, false); // Enable or disable checks as needed
  callback(result);
}

async function MDPEMRSStores(data, payload, callback) {
  const [firstElement, ...otherElements] = data;

  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: "Please Upload Valid File" });
  }
  const result = await processMDPEData(data, payload, "MDPEMRSStores", "MDPEMRS", "MRSStores", false, false); // Enable or disable checks as needed
  callback(result);
}

async function MDPEDRSStores(data, payload, callback) {
  const [firstElement, ...otherElements] = data;

  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: "Please Upload Valid File" });
  }
  const result = await processMDPEData(data, payload, "MDPEDRSStores", "MDPEDRS", "DRSStores", false, false); // Enable or disable checks as needed
  callback(result);
}

async function MDPECommercialMetersStores(data, payload, callback) {
  const [firstElement, ...otherElements] = data;

  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: "Please Upload Valid File" });
  }
  const result = await processMDPEData(data, payload, "MDPECommercialMetersStores", "MDPECommercialMeters", "CommercialMetersStores", false, false); // Enable or disable checks as needed
  callback(result);
}

async function MDPESaddleStores(data, payload, callback) {
  const [firstElement, ...otherElements] = data;

  if (firstElement.formId !== payload.formId) {
    return callback({ status: 204, message: "Please Upload Valid File" });
  }
  const result = await processMDPEData(data, payload, "MDPESaddleStores", "MDPESaddle", "SaddleStores", false, false); // Enable or disable checks as needed
  callback(result);
}










async function MDPEStores(data, payload, collectionName, callback) {
  const headers = Object.keys(data[0]);
  const formattedData = data.map(row => {
    const rowData = {};
    headers.forEach(header => {
      rowData[header] = row[header];
    });
    return rowData;
  });
  const [firstElement, ...otherElements] = data;


  var assetsform = await client.db("AGPTRIAL").collection("AssetsForm").find({ _id: ObjectId.createFromHexString(firstElement.formId) }, {
    projection: {
      objectType: 1, name: 1, displayField: 1
    }
  }).toArray();
  assetsform = assetsform[0];
  var user;
  if (payload.storeUserName) {
    user = await client.db("AGPTRIAL").collection('Users').findOne({ 'username': payload.storeUserName });
  }


  const typeSchema = storesEditsSchema['MDPE'][assetsform.name];
  const validationResults = validateData(otherElements, typeSchema);
  console.log(JSON.stringify(validationResults, null, 2));
  if (validationResults !== "Success") {
    return callback({ status: 208, message: validationResults })
  }



  otherElements.forEach((element) => {
    const result = [];

    // Iterate through the displayField array to match and build displayName
    assetsform.displayField.forEach(item => {
      if (element.hasOwnProperty(item.id)) {
        let obj = {};
        obj[item.label] = element[item.id] || null; // Ensure undefined values are set to null
        result.push(obj);
      }
    });

    // Add displayName as a property of the current element
    if (result.length > 0) {
      element['displayName'] = result; // Add displayName to the element
    }
    if (payload.storeUserName) {

      if (user) {
        element['storeUser'] = { '_id': user._id, 'username': payload.storeUserName };
      } else {
        element['storeUser'] = { 'username': payload.storeUserName, "username": user.name };
      }
    }
    if (payload.VendorName) {
      element['Vendor'] = { 'VendorName': payload.VendorName };
    }
    if (vendors) {
      element['Vendor'] = vendors.name;
      element['VendorId'] = vendors._id;
    }
    element['formId'] = ObjectId.createFromHexString(firstElement.formId);
    element['departmentName'] = payload.departmentName;
    element['departmentId'] = ObjectId.createFromHexString(payload.departmentId)
    if (element['Diameter (mm)']) {
      element['Diameter'] = parseInt(element['Diameter (mm)'])
    }

  });
  const formatted = mergeWithSchema(otherElements, records[collectionName])
  await client.db("AGPTRIAL").collection(collectionName).insertMany(formatted);
  callback({ status: 200, message: 'Data inserted successfully', insertedRows: (formattedData.length) - 1 });

}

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
  [commonFunc.forms.Pipe.formId]: "SteelPipe"
};



async function validateDocumentsForInsertion(collectionName, formatted, uniqueFields) {
  const db = client.db("AGPTRIAL");
  const collection = db.collection(collectionName);

  let errors = [];
  const seenRecords = new Set();

  for (const record of formatted) {
    const emptyFields = uniqueFields
      .filter(field => !record.hasOwnProperty(field) || record[field] === null || record[field] === undefined || record[field] === "")
      .map(field => `${field}: missing or empty`);

    if (emptyFields.length > 0) {
      // If there are empty fields, add an error and skip duplicate check
      errors.push(`Record missing required values: { ${emptyFields.join(", ")} }`);
      continue; // Skip duplicate check if mandatory fields are missing or empty
    }

    // Create a unique identifier for the current record based on unique fields
    const uniqueIdentifier = uniqueFields.map(field => record[field]).join('|');

    // Check for duplicates within the input data itself
    if (seenRecords.has(uniqueIdentifier)) {
      errors.push(`Duplicate record found within input data for fields { ${uniqueFields.map(field => `${field}: ${record[field]}`).join(", ")} }`);
      continue; // Skip database check if duplicate is found within input data
    }

    // Add the unique identifier to the set of seen records
    seenRecords.add(uniqueIdentifier);

    // Build the query for checking duplicates in the database
    const query = {};
    uniqueFields.forEach(field => {
      query[field] = record[field];
    });

    // Check for duplicates in the collection (database)
    const duplicate = await collection.findOne(query);
    if (duplicate) {
      // Construct a detailed error message using values from the duplicate
      const fieldDetails = uniqueFields
        .map(field => `${field}: ${duplicate[field] !== undefined ? duplicate[field] : "missing"}`)
        .join(", ");
      errors.push(`Duplicate record found in the database with combination of fields { ${fieldDetails} }`);
    }
  }

  // If there are errors, return false with error messages
  if (errors.length > 0) {
    return { success: false, errors };
  }

  // If all checks pass, return true
  return { success: true, errors: [] };
}



async function validateMandatoryFields(formatted, mandatoryFields) {
  let errors = [];

  for (const record of formatted) {
    const missingFields = mandatoryFields
      .filter(field => !record.hasOwnProperty(field) || record[field] === undefined)
      .map(field => `${field}: missing`);

    if (missingFields.length > 0) {
      errors.push(`Record missing mandatory fields: { ${missingFields.join(", ")} }`);
    }
  }
  if (errors.length > 0) {
    return { success: false, errors };
  }
  return { success: true, errors: [] };
}




function mergeWithSchema(payload, schema) {
  return Object.values(payload).map(record => {
    const completeRecord = { ...schema };

    Object.keys(completeRecord).forEach(key => {
      if (record.hasOwnProperty(key)) {
        if (key === 'storeUser') {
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
  const completeStoreUser = { ...schemaStoreUser }; // Create a copy of the storeUser schema

  // Populate the 'storeUser' fields according to the payload, keeping schema defaults for missing values
  if (payloadStoreUser._id) {
    completeStoreUser._id = payloadStoreUser._id; // Assign the ObjectId if present
  }

  if (payloadStoreUser.username) {
    completeStoreUser.username = payloadStoreUser.username; // Assign the username if present
  }

  return completeStoreUser;
}

module.exports = {
  SteelPipe: SteelPipe,
  SteelCapStores: SteelCapStores,
  SteelElbowStores: SteelElbowStores,
  SteelTeeStores: SteelTeeStores,
  SteelBendStores: SteelBendStores,
  SteelValveStores: SteelValveStores,
  SteelReducerStores: SteelReducerStores,
  MDPEStores: MDPEStores,
  MDPECoilStores: MDPECoilStores,
  MDPEElbowStores: MDPEElbowStores,
  MDPEReducerStores: MDPEReducerStores,
  MDPECouplerStores: MDPECouplerStores,
  MDPETeeStores: MDPETeeStores,
  MDPEEndCapStores: MDPEEndCapStores,
  MDPETransitionFittingStores: MDPETransitionFittingStores,
  MDPEPEValveStores: MDPEPEValveStores,
  MDPEServiceRegulatorStores: MDPEServiceRegulatorStores,
  MDPECommercialMetersStores: MDPECommercialMetersStores,
  MDPEDRSStores: MDPEDRSStores,
  MDPEMRSStores: MDPEMRSStores,
  MDPESaddleStores: MDPESaddleStores
}