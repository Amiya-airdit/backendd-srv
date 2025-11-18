var constants = {
  //connectionURL : 'mongodb://localhost:2718/ThinkgasProd',
  // connectionURL: 'mongodb://tgdbUser:passwordStrong!123@52.172.29.249:32018/ThinkGasProductionDB',
  // connectionURL : 'mongodb://tgdbUser:TGRWUser123@13.71.116.93:32018/ThinkGasUATDB-prod',
  // connectionURL : 'mongodb://192.168.110.45:2718/ThinkGasProductionDB-2101',
  // connectionURL : 'mongodb://localhost:27017/ThinkGasProductionDB-21-05-2021',
  // connectionURL : 'mongodb://192.168.110.45:2718/ThinkGasProductionDB-2101',
  // connectionURL: 'mongodb://192.168.110.54:32018/AGandPTestDB',
  // connectionURL: 'mongodb://10.138.1.73:32018/AGandPDevDB',
  // connectionURL : 'mongodb://172.26.51.7:32018/AGPUATDB',
  // connectionURL: 'mongodb://10.138.1.73:32018/AGandPTestDB',
  connectionURL : 'mongodb://agprwUser:passwordStrong@172.26.110.5:32018/AGPUATDB',

  pwd: "mm@1234",
  // uri : '10.138.1.73',
  // uri: "192.168.110.54",
  // uri : '183.82.100.86',
  // uri : '192.168.110.81',
  // uri : '183.82.100.86',
  uri: "172.26.110.5",
  // db : 'ThinkGasProductionDB-merge',
  // db:'ThinkGasProductionDB-2101',
  db: 'AGPUATDB',
  Version: '2.0',
  FILE_DOWNLOADS_LOCATION: "filedownloads/",
  EXCEL_DOWNLOADS_LOCATION: "ReportFiles/",
  MDPE_FILE_UPLOAD_LOCATION: "filemdpestoreuploads/",
  STEEL_FILE_UPLOAD_LOCATION: "steelstoreuploads/",
  HELP_FILE: "ThinkGasCustomizations/thinkgas-module/help_file.pdf",
  dataExport: {
    manualfilePath: "/mnt/shared/QCM/Data_export/QCM_Manual_Export_Json_Data",
    schedulerFilePath: "/mnt/shared/QCM/Data_export/QCM_Schedular_Export_Json_Data",
    mediaPath:"/mnt/shared/QCM/media",
    newPdfPath:"/mnt/shared/GIS/Reports/Plots",
    processedPdfPath:"/mnt/shared/QCM/Pdf/processed"
  },
  environment: "",
  postgresql: {
    host: "172.25.110.4",
    port: 5432,
    database: "agp_uat_qcm_db",
    user: "postgres",
    password: "postgres"
  },
  smtpConfigFilePath: 'utils/config.xlsx',
  ttlIndexTime: 1800,
  releaseLicenseSchedulerTime: 600000,
  // webURL:"http://104.211.244.147:8081"
  // webURL:"http://183.82.100.86:8084/#/"
  webURL: "https://qcmuat.agppratham.com/"
}
module.exports = constants;

