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


// const validationFunctions = {

//   Text: (value) => typeof value === 'string',
//   Number: (value) => {
//     if (typeof value === 'string' && /^\d+$/.test(value)) {
//       value = Number(value);
//     }
//     return typeof value === 'number' && !isNaN(value);
//   },
//   Dropdown: (value, options) => options.includes(value),
//   Date: (value) => {
//     const mmDdYyyyPattern = /^\d{2}\/\d{2}\/\d{4}$/;
//     if (mmDdYyyyPattern.test(value)) {
//       const [month, day, year] = value.split('/').map(Number);

//       if (day < 1 || day > 31 || month < 1 || month > 12 || year.toString().length !== 4) {
//         return false;
//       }

//       const date = new Date(`${year}-${month}-${day}`);
//       return !isNaN(date) &&
//         date.getDate() === day &&
//         date.getMonth() + 1 === month &&
//         date.getFullYear() === year;
//     }
//     return false;
//   }

// }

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
    const mmDdYyyyPattern = /^\d{2}\/\d{2}\/\d{4}$/;
    // if (mmDdYyyyPattern.test(value)) {
    //   const [month, day, year] = value.split('/').map(Number);

    //   if (day < 1 || day > 31 || month < 1 || month > 12 || year.toString().length !== 4) {
    //     return false;
    //   }

    //   const date = new Date(`${year}-${month}-${day}`);
    //   return !isNaN(date) &&
    //     date.getDate() === day &&
    //     date.getMonth() + 1 === month &&
    //     date.getFullYear() === year;
    // }

    return true;
  }
};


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

  if (pipeNumbers.length !== uniquePipeNumbers.size) {
    return callback({ status: 204, message: "Duplicate Pipe No found in the input data" })
  }

  // Check for existing 'Pipe No' in the database
  const existingPipes = await client
    .db("AGPTRIAL")
    .collection("SteelPipe")
    .find({ 'Pipe No': { $in: pipeNumbers } })
    .toArray();

  if (existingPipes.length > 0) {
    const existingPipeNos = existingPipes.map(pipe => pipe['Pipe No']).join(', ');
    return callback({ status: 204, message: `The following Pipe No(s) already exist in the database: ${existingPipeNos}` })
  }


  // Example of inserting data into the database
  var assetsform = await client.db("AGPTRIAL").collection("AssetsForm").find({ _id: ObjectId.createFromHexString(commonFunc.forms.Pipe.formId) }, {
    projection: {
      objectType: 1, name: 1, displayField: 1
    }
  }).toArray();
  assetsform = assetsform[0];
  const result = [];
  const user = await client.db("AGPTRIAL").collection('SteelPipe').findOne({ 'username': payload.storeUserName });

  console.log(JSON.stringify(otherElements) + "other");
  console.log(JSON.stringify(assetsform.displayField) + "asset");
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
      element['Length (m)'] = element['Length'];
    }
    if (payload.storeUserName) {
      element['storeUser'] = { 'username': payload.storeUserName };
      if (user) {
        element['storeUser'] = { '_id': user._id };
      }
    }
    if (payload.VendorName) {
      element['Vendor'] = { 'VendorName': payload.VendorName };
    }
    element['formId'] = ObjectId.createFromHexString(firstElement.formId);
    element['Status'] = 'New';
    element['formName'] = "Pipe"
    element['departmentName'] = payload.departmentName;
    element['departmentId'] = ObjectId.createFromHexString(payload.departmentId)

  });
  console.log(otherElements + "LAST");
  const formatted = mergeWithSchema(otherElements, records.SteelPipe)
  await client.db("AGPTRIAL").collection('SteelPipe').insertMany(formatted);
  callback({ status: 200, message: 'Data inserted successfully', insertedRows: formattedData.length });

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

  if (pipeNumbers.length !== uniquePipeNumbers.size) {
    return callback({ status: 204, message: "Duplicate Cap No found in the input data" })
  }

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


  const user = await client.db("AGPTRIAL").collection('SteelCapStores').findOne({ 'username': payload.storeUserName });
  const result = [];
  const typeSchema = storesEditsSchema['Steel']["Cap"];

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
      element['storeUser'] = { 'username': payload.storeUserName };
      if (user) {
        element['storeUser'] = { '_id': user._id };
      }
    }
    if (payload.VendorName) {
      element['Vendor'] = { 'VendorName': payload.VendorName };
    }
    element['formId'] = ObjectId.createFromHexString(firstElement.formId);
    element['departmentName'] = payload.departmentName;
    element['departmentId'] = ObjectId.createFromHexString(payload.departmentId)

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

  if (pipeNumbers.length !== uniquePipeNumbers.size) {
    return callback({ status: 204, message: "Duplicate Elbow No found in the input data" })
  }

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


  const user = await client.db("AGPTRIAL").collection('SteelElbowStores').findOne({ 'username': payload.storeUserName });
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
      element['storeUser'] = { 'username': payload.storeUserName };
      if (user) {
        element['storeUser'] = { '_id': user._id };
      }
    }
    if (payload.VendorName) {
      element['Vendor'] = { 'VendorName': payload.VendorName };
    }
    element['formId'] = ObjectId.createFromHexString(firstElement.formId);
    element['departmentName'] = payload.departmentName;
    element['departmentId'] = ObjectId.createFromHexString(payload.departmentId)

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

  if (pipeNumbers.length !== uniquePipeNumbers.size) {
    return callback({ status: 204, message: "Duplicate Tee No found in the input data" })
  }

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


  const user = await client.db("AGPTRIAL").collection('SteelTeeStores').findOne({ 'username': payload.storeUserName });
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
      element['storeUser'] = { 'username': payload.storeUserName };
      if (user) {
        element['storeUser'] = { '_id': user._id };
      }
    }
    if (payload.VendorName) {
      element['Vendor'] = { 'VendorName': payload.VendorName };
    }
    element['formId'] = ObjectId.createFromHexString(firstElement.formId);
    element['departmentName'] = payload.departmentName;
    element['departmentId'] = ObjectId.createFromHexString(payload.departmentId)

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

  if (pipeNumbers.length !== uniquePipeNumbers.size) {
    return callback({ status: 204, message: "Duplicate Bend Number found in the input data" })
  }

  var assetsform = await client.db("AGPTRIAL").collection("AssetsForm").find({ _id: ObjectId.createFromHexString(firstElement.formId) }, {
    projection: {
      objectType: 1, name: 1, displayField: 1
    }
  }).toArray();
  assetsform = assetsform[0];


  const existingPipes = await client
    .db("AGPTRIAL")
    .collection("SteelBendStores")
    .find({ 'Bend No': { $in: pipeNumbers } })
    .toArray();

  if (existingPipes.length > 0) {
    const existingPipeNos = existingPipes.map(pipe => pipe['Bend Number']).join(', ');
    return callback({ status: 204, message: `The following Bend Number(s) already exist in the database: ${existingPipeNos}` })
  }


  const user = await client.db("AGPTRIAL").collection('SteelBendStores').findOne({ 'username': payload.storeUserName });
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
      element['storeUser'] = { 'username': payload.storeUserName };
      if (user) {
        element['storeUser'] = { '_id': user._id };
      }
    }
    if (payload.VendorName) {
      element['Vendor'] = { 'VendorName': payload.VendorName };
    }
    element['formId'] = ObjectId.createFromHexString(firstElement.formId);
    element['departmentName'] = payload.departmentName;
    element['departmentId'] = ObjectId.createFromHexString(payload.departmentId)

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

  if (pipeNumbers.length !== uniquePipeNumbers.size) {
    return callback({ status: 204, message: "Duplicate ID found in the input data" })
  }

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


  const user = await client.db("AGPTRIAL").collection('SteelValveStores').findOne({ 'username': payload.storeUserName });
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
      element['storeUser'] = { 'username': payload.storeUserName };
      if (user) {
        element['storeUser'] = { '_id': user._id };
      }
    }
    if (payload.VendorName) {
      element['Vendor'] = { 'VendorName': payload.VendorName };
    }
    element['formId'] = ObjectId.createFromHexString(firstElement.formId);
    element['departmentName'] = payload.departmentName;
    element['departmentId'] = ObjectId.createFromHexString(payload.departmentId)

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

  if (pipeNumbers.length !== uniquePipeNumbers.size) {
    return callback({ status: 204, message: "Duplicate Reducer Number found in the input data" })
  }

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

  const user = await client.db("AGPTRIAL").collection('SteelReducerStores').findOne({ 'username': payload.storeUserName });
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
      element['displayName'] = result; // Add displayName to the element
    }
    if (payload.storeUserName) {
      element['storeUser'] = { 'username': payload.storeUserName };

      if (user) {
        element['storeUser'] = { '_id': user._id };
      }
    }
    if (payload.VendorName) {
      element['Vendor'] = { 'VendorName': payload.VendorName };
    }
    element['formId'] = ObjectId.createFromHexString(firstElement.formId);
    element['departmentName'] = payload.departmentName;
    element['departmentId'] = ObjectId.createFromHexString(payload.departmentId)

  });
  const formatted = mergeWithSchema(otherElements, records.SteelReducerStores)
  await client.db("AGPTRIAL").collection('SteelReducerStores').insertMany(formatted);
  callback({ status: 200, message: 'Data inserted successfully', insertedRows: (formattedData.length) - 1 });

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
        element['storeUser'] = { 'username': payload.storeUserName };
      }
    }
    if (payload.VendorName) {
      element['Vendor'] = { 'VendorName': payload.VendorName };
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
  MDPEStores: MDPEStores

}