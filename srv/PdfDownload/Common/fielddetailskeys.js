var properties={
    id:"id",
    type:"type",
    lableName:"label",
    disabled:"disabled",
    required:"isRequired",
    minlength:"minLength",
    maxlength:"maxLength",
    placeholder:"placeholder",
    defaultValue:"defaultValue",
    imagesize:"imageSize",
    videoDuration:"videoDuration",
    minimum:"minimum",
    maximum:"maximum",
    options:"options",
    multipleSelection:"isAllowMultiselection",
    minDate:"minDate",
    maxDate:"maxDate",
    dateType:"typeOfDateSelected",
    formula:"formula",
    position:"position",
    underHeading:"isUnderHeading",
    dependenField:"isDependentField",
    breakOf:"breakOf",
    isTable:"isTable"
};
var excelKeys={
    lableName:"Lable name",
    type:"Type",
    defaultValue:"Default value",
    options:"Option values",
    optionValue:"Option internal values",
    required:"Required"
};
var fieldTypes={
    textbox:"textBox",
    textarea:"textArea",
    number:"number",
    camera:"camera",
    video:"video",
    signature:"signature",
    rating:"rating",
    checkbox:"checkBox",
    radio:"radio",
    select:"select",
    map:"map",
    calendar:"calendar",
    calculation:"calculation",
    barcode:"barcode",
    header:"heading",
    break:"break"
}

module.exports={
    properties:properties,
    excelKeys:excelKeys,
    fieldTypes:fieldTypes
}