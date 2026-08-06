const sendSuccess = (res, message, data = {}, statusCode = 200) => {
  res.status(statusCode).json({ success: true, message, data });
};

const sendError = (res, message, statusCode = 400, errors = []) => {
  res.status(statusCode).json({ success: false, message, errors });
};

module.exports = { sendSuccess, sendError };
