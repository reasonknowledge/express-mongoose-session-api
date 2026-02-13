// controllers/studentController.js
const moment = require('moment')
const Student = require('../models/studentModel')

const getallstudents = async (req, res) => {
  try {
    const students = await Student.getallstudents()
    res.status(200).json(students)
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur lors de la récupération des étudiants: ' + error.message })
  }
}

const getstudentbyid = async (req, res) => {
  try {
    const studentData = await Student.getstudentbyid(req.params.id)
    if (!studentData) {
      return res.status(404).json({ message: 'Étudiant non trouvé' })
    }
    res.status(200).json(studentData)
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur lors de la récupération de l'étudiant: " + error.message })
  }
}

const addstudent = async (req, res) => {
  try {
    const newStudentId = await Student.createstudent(req.body)
    res.status(201).json({ message: 'Étudiant créé avec succès', id: newStudentId })
  } catch (error) {
    res.status(400).json({ error: "Erreur lors de l'ajout de l'étudiant: " + error.message })
  }
}

const updatestudent = async (req, res) => {
  try {
    if (req.body.annee) {
      const year = moment(req.body.annee, 'YYYY', true)
      if (year.isValid()) {
        req.body.annee = year.year()
      } else {
        delete req.body.annee
      }
    }

    await Student.updatestudent(req.params.id, req.body)
    res.status(200).json({ message: 'Étudiant mis à jour avec succès' })
  } catch (error) {
    res.status(400).json({ error: "Erreur lors de la mise à jour de l'étudiant: " + error.message })
  }
}

const deletestudent = async (req, res) => {
  try {
    await Student.deletestudent(req.params.id)
    res.status(200).json({ message: 'Étudiant supprimé avec succès' })
  } catch (error) {
    res.status(404).json({ error: "Erreur lors de la suppression de l'étudiant: " + error.message })
  }
}

module.exports = {
  getallstudents,
  getstudentbyid,
  addstudent,
  updatestudent,
  deletestudent,
}
