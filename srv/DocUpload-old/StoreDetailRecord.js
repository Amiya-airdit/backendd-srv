const SteelPipe = {
    "Length (m)": null,
    "Pipe No": '',
    "departmentId": null,
    "storeUser": null,
    "serverUniqueId": '',
    "Manufacturer": '',
    "uniqueId": '',
    "Vendor": '',
    "Asset Id": null,
    "Barcode": '',
    "geoData": null,
    "upstreamWeld": null,
    "downstreamWeld": null,
    "pipeReference": null,
    "submittedBy": '',
    "submittedTime": null,
    "lastUpdatedDate": null,
    "equipmentType": ['Steel'],
    "ASL no": '',
    "displayName": [],
    "Stringing": new Date().toISOString(),
    "isSplit": false,
    "formName": 'Pipe',
    "formId": null,
    "assignedDate": null,
    "createdDateTime": new Date(),
    "isDeleted": false,
    "Status": 'New',
    "Bend Details": null,
    "DGPS Level": null,
    "Type of Coating": '',
    "Grade": '',
    "Remarks": null,
    "Wall Thickness": '',
    "Length": null,
    "Heat No": '',
    "Coating No": '',
    "Diameter": '',
    "projectId": null,
    "QA/QC Status": 'QC Pending',
    "Stringing Date": '',
    "lastConsumedDate": null,
    "lastUpdatedBy": '',
    "Status": 'New',
    "projectName": '',
    "departmentName": ''
  };
  const SteelCapStores = {
    
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "Diameter": '', // String for diameter, e.g., "8"
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Status": 'New', // String for status, e.g., "Consumed"
    "Quantity": 1,
    "Manufacturer": '', // String for manufacturer, e.g., "Hyd1"
    "Material": '', // String for material, e.g., "M1"
    "Cap No": '', // String for cap number, e.g., "C1"
    "Connection Type": '', // String for connection type, e.g., "Future Tapping"
    "Date Manufactured": null, // Date placeholder
    "isDeleted": false, // Boolean to track if the document is deleted
    "Vendor": '', // String for vendor, empty if not provided
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'Cap', // String for form name, e.g., "Cap"
    "Barcode": '', // String for barcode, e.g., "SC00111"
    "Asset Id": '', // String for asset ID, e.g., "Cap-1"
    "projectId": null, // ObjectId placeholder
    "projectName": '', // String for project name, e.g., "Steel Test Project"
    "departmentName": '' // String for department name, e.g., "test"
  };

  const SteelElbowStores = {
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "Diameter": '', // String for diameter
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Length (m)": '', // String for length
    "Coating Number": '', // String for coating number
    "Heat No": '', // String for heat number
    "Status": 'New', // String for status
    "isDeleted": false, // Boolean for deletion status
    "Vendor": '', // String for vendor
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'Elbow', // String for form name
    "Quantity": 1,
    "Elbow No": '', // String for elbow number
    "System Type": '', // String for system type
    "Material": '', // String for material
    "Manufacturer": '', // String for manufacturer
    "Connection Type": '', // String for connection type
    "Date Manufactured": null, // Date placeholder
    "Asset Id": '', // String for asset ID
    "Barcode": '', // String for barcode
    "projectId": null, // ObjectId placeholder
    "projectName": '', // String for project name
    "departmentName": '', // String for department name
    "slNo": '' // String for serial number
  };
  

  const SteelTeeStores = {
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "Batch No": 0, // Number for batch number
    "Wall Thickness (mm)": 0, // Number for wall thickness
    "Diameter": '', // String for diameter
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Length (m)": '', // String for length
    "Coating Number": '', // String for coating number
    "Heat No": '', // String for heat number
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'Tee', // String for form name
    "Status": 'New', // String for status
    "Vendor": '', // String for vendor
    "isDeleted": false, // Boolean for deletion status
    "Tee No": '', // String for tee number
    "Type": '', // String for type
    "Date Manufactured": null, // Date placeholder
    "Connection Type": '', // String for connection type
    "Material": '', // String for material
    "Manufacturer": '', // String for manufacturer
    "Quantity": 1,
    "Barcode": '', // String for barcode
    "Asset Id": '', // String for asset ID
    "projectId": null, // ObjectId placeholder
    "projectName": '', // String for project name
    "departmentName": '', // String for department name
    "slNo": '' // String for serial number
  };

  const SteelBendStores = {
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "Wall Thickness (mm)": '', // String for wall thickness
    "Diameter": '', // String for diameter
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Manufacturer": '', // String for manufacturer
    "Length (m)": '', // String for length
    "Coating Number": '', // String for coating number
    "Heat No": '', // String for heat number
    "Status": 'New', // String for status
    "isDeleted": false, // Boolean for deletion status
    "Vendor": '', // String for vendor
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'Bend', // String for form name
    "Quantity": 1,
    "Angle": '', // String for angle
    "Bend Number": '', // String for bend number
    "Asset Id": '', // String for asset ID
    "Barcode": '', // String for barcode
    "projectId": null, // ObjectId placeholder
    "projectName": '', // String for project name
    "departmentName": '', // String for department name
    "slNo": '' // String for serial number
  };

  const SteelValveStores = {
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "Batch No": 0, // Number for batch number
    "Length (m)": 0, // Number for length
    "Wall Thickness (mm)": 0, // Number for wall thickness
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'Valve', // String for form name
    "Status": 'New', // String for status
    "Vendor": '', // String for vendor
    "isDeleted": false, // Boolean for deletion status
    "Type": '', // String for type (e.g., Ball)
    "Pressure": '', // String for pressure (e.g., HP)
    "Material": '', // String for material (e.g., Steel)
    "ID": '', // String for ID
    "Quantity": 1,
    "Manufacturer": '', // String for manufacturer
    "Barcode": '', // String for barcode
    "Asset Id": '', // String for asset ID
    "projectId": null, // ObjectId placeholder
    "projectName": '', // String for project name
    "departmentName": '', // String for department name
    "slNo": '' // String for serial number
  };
  


  const SteelReducerStores = {
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "Batch No": 0, // Number for batch number
    "Length (m)": 0, // Number for length
    "Wall Thickness (mm)": 0, // Number for wall thickness
    "Type": '', // String for type
    "Material": '', // String for material
    "Reducer Number": '', // String for reducer number
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // String for created date time (Unix timestamp or Date object)
    "Manufacturer": '', // String for manufacturer
    "Status": 'New', // String for status
    "isDeleted": false, // Boolean for deletion status
    "Vendor": '', // String for vendor
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'Reducer', // String for form name
    "Quantity": 1, // Number for quantity
    "Size": '', // String for size
    "Asset Id": '', // String for asset ID
    "Barcode": '', // String for barcode
    "projectId": null, // ObjectId placeholder
    "projectName": '', // String for project name
    "departmentName": '', // String for department name
    "slNo": '' // String for serial number
  };

  const MDPECoilStores = {
    "formId": null, // ObjectId placeholder
    "departmentId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Status": 'New', // String for status
    "isDeleted": false, // Boolean for deletion status
    "Vendor": '', // String for vendor
    "Manufacturer": '', // String for manufacturer
    "Consumed Length": 0, // Number for consumed length
    "assignedDate": null, // Date placeholder
    "formName": 'Coil', // String for form name
    "Barcode": '', // String for barcode
    "projectId": null, // ObjectId placeholder
    "departmentName": '', // String for department name
    "projectName": '', // String for project name
    "Diameter": 0, // String for diameter
    "Pipe Length": 0, // Number for pipe length
    "Coil Number/Batch Number": '', // String for coil or batch number
    "Asset Id": '' // String for asset ID
  };

  const MDPECommercialMetersStores = {
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "vendorId": null, // ObjectId placeholder
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'Commercial Meters', // String for form name
    "Status": 'New', // String for status
    "Vendor": '', // String for vendor
    "isDeleted": false, // Boolean for deletion status
    "Capacity": '', // String for capacity
    "Size": '', // String for size
    "Quantity": 1, // Number for quantity
    "Meter Number": '', // String for meter number
    "Meter Type": '', // String for meter type
    "Manufacturer": '', // String for manufacturer
    "Batch Number/Lot No": '', // String for batch number or lot number
    "Barcode": '', // String for barcode
    "Asset Id": null, // Can be string or null
    "projectName": null, // String or null for project name
    "departmentName": '',
    "projectId": null, // String for department name
  };

  const MDPECouplerStores = {
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "projectId": null,
    "vendorId": null, // ObjectId placeholder
    "Diameter": '', // String for diameter
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Status": 'New', // String for status
    "isDeleted": false, // Boolean for deletion status
    "Vendor": '', // String for vendor
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'Coupler', // String for form name
    "Quantity": 1, // Number for quantity
    "Manufacturer": '', // String for manufacturer
    "Asset Id": null, // Can be string or null
    "Barcode": '', // String for barcode
    "Batch No/Lot No": '', // String for batch number or lot number
    "projectName": null, // String or null for project name
    "departmentName": '' // String for department name
  };

  const MDPEDRSStores  = {
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "vendorId": null, // ObjectId placeholder
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'DRS', // String for form name
    "Status": 'New', // String for status
    "Vendor": '', // String for vendor
    "isDeleted": false, // Boolean for deletion status
    "Batch Number/Lot No": '', // String for batch number or lot number
    "Quantity": 1, // Number for quantity
    "Manufacturer": '', // String for manufacturer
    "Barcode": '', // String for barcode
    "Asset Id": '', // String for asset ID
    "projectId": null, // ObjectId placeholder
    "projectName": '', // String for project name
    "departmentName": '' // String for department name
  };

  const MDPEElbowStores = {
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "vendorId": null, // ObjectId placeholder
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Status": 'New', // String for status
    "isDeleted": false, // Boolean for deletion status
    "Vendor": '', // String for vendor
    "Manufacturer": '', // String for manufacturer
    "assignedDate": null, // Date placeholder
    "formName": 'Elbow', // String for form name
    "Quantity": 1, // Number for quantity
    "Angle": 0, // Number for angle
    "Barcode": '', // String for barcode
    "projectId": null, // ObjectId placeholder
    "departmentName": '', // String for department name
    "projectName": '', // String for project name
    "AssetId": '', // String for asset ID
    "Batch No/Lot No": '', // String for batch number or lot number
    "Diameter": '', // String for diameter
    "Consumed Quantity": 0 // Number for consumed quantity
  };
  

  const MDPEEndCapStores = {
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "vendorId": null, // ObjectId placeholder
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Status": 'New', // String for status
    "Quantity": 1, // Number for quantity
    "Manufacturer": '', // String for manufacturer
    "Diameter (mm)": '', // String for diameter
    "isDeleted": false, // Boolean for deletion status
    "Vendor": '', // String for vendor
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'End Cap', // String for form name
    "Barcode": '', // String for barcode
    "Asset Id": '', // String for asset ID
    "projectId": null, // ObjectId placeholder
    "Batch No/Lot No": '', // String for batch number or lot number
    "projectName": '', // String for project name
    "departmentName": '' // String for department name
  };

  const MDPEMRSStores = {
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "projectId": null,
    "vendorId": null, // ObjectId placeholder
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'MRS', // String for form name
    "Status": 'New', // String for status
    "Vendor": '', // String for vendor
    "isDeleted": false, // Boolean for deletion status
    "Quantity": 1, // Number for quantity
    "Serial Number": '', // String for serial number
    "Manufacturer": '', // String for manufacturer
    "Batch Number/Lot No": '', // String for batch number or lot number
    "Barcode": '', // String for barcode
    "Asset Id": null, // Can be string or null
    "projectName": null, // String or null for project name
    "departmentName": '' // String for department name
  };
  

  const MDPEPEValveStores = {
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "projectId": null,
    "vendorId": null, // ObjectId placeholder
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'PE Valve', // String for form name
    "Status": 'New', // String for status
    "Vendor": '', // String for vendor
    "isDeleted": false, // Boolean for deletion status
    "Size (mm)": 0, // Number for size in mm
    "Quantity": 1, // Number for quantity
    "Manufacturer": '', // String for manufacturer
    "Barcode": '', // String for barcode
    "Asset Id": null, // Can be string or null
    "Batch No/Lot No": null, // Can be string or null
    "projectName": null, // String or null for project name
    "departmentName": '' // String for department name
  };

  const MDPEReducerStores = {
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "projectId": null,
    "vendorId": null, // ObjectId placeholder
    "Size": '', // String for size
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Status": 'New', // String for status
    "isDeleted": false, // Boolean for deletion status
    "Vendor": '', // String for vendor
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'Reducer', // String for form name
    "Quantity": 1, // Number for quantity
    "Manufacturer": '', // String for manufacturer
    "Asset Id": null, // Can be string or null
    "Barcode": '', // String for barcode
    "Batch No/Lot No": '', // String for batch number or lot number
    "projectName": null, // String or null for project name
    "departmentName": '' // String for department name
  };

  const MDPESaddleStores = {
    "Manufacturer": '', // String for manufacturer
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "projectId": null,
    "vendorId": null, // ObjectId placeholder
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Status": 'New', // String for status
    "isDeleted": false, // Boolean for deletion status
    "Vendor": '', // String for vendor
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'Saddle', // String for form name
    "Quantity": 1, // Number for quantity
    "Size (mm)": '', // String for size in mm
    "Barcode": '', // String for barcode
    "Asset Id": null, // Can be string or null
    "Batch No/Lot No": '', // String for batch number or lot number
    "projectName": null, // String or null for project name
    "departmentName": '' // String for department name
  };
  
  
  
  const MDPEServiceRegulatorStores = {
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "projectId": null,
    "vendorId": null, // ObjectId placeholder
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'Service Regulator', // String for form name
    "Status": 'New', // String for status
    "Vendor": '', // String for vendor
    "isDeleted": false, // Boolean for deletion status
    "Serial Number": '', // String for serial number
    "Manufacturer": '', // String for manufacturer
    "Quantity": 1, // Number for quantity
    "Barcode": '', // String for barcode
    "Asset Id": null, // Can be string or null
    "Batch No/Lot No": '', // String for batch number or lot number
    "projectName": null, // String or null for project name
    "departmentName": '' // String for department name
  };
  
  
  const MDPETeeStores = {
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "storeUser": {
      "_id": null, // ObjectId placeholder
      "username": '' // String for username
    },
    "projectId": null,
    "vendorId": null, // ObjectId placeholder
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Manufacturer": '', // String for manufacturer
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'Tee', // String for form name
    "Status": 'New', // String for status
    "Vendor": '', // String for vendor
    "isDeleted": false, // Boolean for deletion status
    "Size (mm)": '', // String for size in mm
    "Quantity": 1, // Number for quantity
    "Barcode": '', // String for barcode
    "Asset Id": null, // Can be string or null
    "Batch No/Lot No": null, // Can be string or null
    "projectName": null, // String or null for project name
    "departmentName": '' // String for department name
  };
  
  
  const MDPETransitionFittingStores = {
    "departmentId": null, // ObjectId placeholder
    "formId": null, // ObjectId placeholder
    "vendorId": null, // ObjectId placeholder
    "lastConsumedDate": null, // Date placeholder
    "createdDateTime": new Date(), // Date placeholder
    "Consumed Quantity": 0, // Number for consumed quantity
    "assignedDate": null, // Date placeholder
    "formName": 'Transition Fitting', // String for form name
    "Status": 'New', // String for status
    "Vendor": '', // String for vendor
    "isDeleted": false, // Boolean for deletion status
    "Quantity": 1, // Number for quantity
    "Manufacturer": '', // String for manufacturer
    "Diameter (mm)": 0, // Number for diameter in mm
    "Barcode": '', // String for barcode
    "Asset Id": '', // String for asset ID
    "projectId": null, // ObjectId placeholder
    "Batch No/Lot No": '', // String for batch number or lot number
    "projectName": '', // String for project name
    "departmentName": '' // String for department name
  };
  
  
  
  
  
  

  module.exports={
    SteelPipe:SteelPipe,
    SteelCapStores:SteelCapStores,
    SteelElbowStores:SteelElbowStores,
    SteelTeeStores:SteelTeeStores,
    SteelBendStores:SteelBendStores,
    SteelValveStores:SteelValveStores,
    SteelReducerStores:SteelReducerStores,
    MDPECoilStores:MDPECoilStores,
    MDPECommercialMetersStores:MDPECommercialMetersStores,
    MDPECouplerStores:MDPECouplerStores,
    MDPEDRSStores:MDPEDRSStores,
    MDPEElbowStores:MDPEElbowStores,
    MDPEEndCapStores:MDPEEndCapStores,
    MDPEMRSStores:MDPEMRSStores,
    MDPEPEValveStores:MDPEPEValveStores,
    MDPEReducerStores:MDPEReducerStores,
    MDPESaddleStores:MDPESaddleStores,
    MDPEServiceRegulatorStores:MDPEServiceRegulatorStores,
    MDPETeeStores:MDPETeeStores,
    MDPETransitionFittingStores:MDPETransitionFittingStores




  }
