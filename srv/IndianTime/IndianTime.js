
function getIndiaDateTimeString() {
    const now = new Date();

    // Convert to IST (UTC+5:30)
    const indiaTime = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));

    const pad = (n) => n.toString().padStart(2, "0");

    const day = pad(indiaTime.getDate());
    const month = pad(indiaTime.getMonth() + 1);
    const year = indiaTime.getFullYear();
    const hours = pad(indiaTime.getHours());
    const minutes = pad(indiaTime.getMinutes());
    const seconds = pad(indiaTime.getSeconds());

    return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
}

function getIndiaDateString() {
    const now = new Date();
    const indiaTime = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
    const pad = n => n.toString().padStart(2, '0');
    return `${indiaTime.getFullYear()}-${pad(indiaTime.getMonth() + 1)}-${pad(indiaTime.getDate())}T${pad(indiaTime.getHours())}:${pad(indiaTime.getMinutes())}:${pad(indiaTime.getSeconds())}`;
}

module.exports = {
    getIndiaDateTimeString,
    getIndiaDateString
}