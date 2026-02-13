// models/studentModel.js
const mongoose = require('mongoose')
const studentSchema = require('../schemas/studentSchema')

studentSchema.statics.getallstudents = async function () {
  return await this.find({})
}

studentSchema.statics.getstudentbyid = async function (id) {
  return await this.findById(id)
}

studentSchema.statics.createstudent = async function (studentData) {
  const newStudent = new this(studentData)
  const savedStudent = await newStudent.save()
  return savedStudent._id
}

studentSchema.statics.updatestudent = async function (id, studentData) {
  const result = await this.findByIdAndUpdate(id, studentData, { new: true, runValidators: true })
  if (!result) {
    throw new Error('Étudiant non trouvé ou aucune mise à jour effectuée.')
  }
  return result
}

studentSchema.statics.deletestudent = async function (id) {
  const result = await this.findByIdAndDelete(id)
  if (!result) {
    throw new Error('Étudiant non trouvé')
  }
  return true
}

const Student = mongoose.model('Student', studentSchema)

module.exports = Student
