const errorHandler = (err, req, res, next) => {
  // Here we ade a function of                                                                                                                    
  const statusCode = res.statusCode ? res.statusCode : 500
  // Here we set a variable with the value of the res.statusCode
  res.status(statusCode)
  // Here we set the statusCode as the response status
  res.json({ message: err.message })
  // Here we set the message as the error message
}
module.exports = {errorHandler}
// Here we exported the erroHandler