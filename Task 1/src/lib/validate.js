function isValidObjectId(id) {
  const { ObjectId } = require('mongodb');
  return ObjectId.isValid(id);
}

module.exports = { isValidObjectId };
