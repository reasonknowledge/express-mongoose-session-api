// models/adminModel.js
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
require('dotenv').config()
const adminSchema = require('../schemas/adminSchema')

adminSchema.statics.signinadmin = async function (email, password) {
  const admin = await this.findOne({ email })

  if (!admin) {
    throw new Error('Admin non trouvé')
  }

  const isPasswordValid = await bcrypt.compare(password, admin.pass)

  if (!isPasswordValid) {
    throw new Error('Mot de passe invalide')
  }

  return { id: admin._id, nom: admin.nom, email: admin.email, role: admin.role }
}

adminSchema.statics.createadmin = async function (adminData) {
  if (!adminData.pass) {
    throw new Error('Le mot de passe est requis pour créer un admin')
  }
  const hashedPassword = await bcrypt.hash(adminData.pass, 10)
  const newAdmin = new this({
    nom: adminData.nom,
    email: adminData.email,
    pass: hashedPassword,
    role: 'admin',
  })
  const savedAdmin = await newAdmin.save()
  return savedAdmin._id
}

const protectadminsignup = async (req, res, next) => {
  try {
    const count = await Admin.countDocuments()
    if (count === 0) {
      return next()
    }
    authentification(req, res, next)
  } catch (error) {
    console.error('Erreur dans protectadminsignup:', error)
    res.status(500).json({ message: 'Erreur serveur' })
  }
}


adminSchema.statics.getalladmins = async function () {
  return await this.find({}, 'nom email role')
}

adminSchema.statics.getadminbyid = async function (id) {
  const admin = await this.findById(id, 'nom email role')
  if (!admin) {
    throw new Error('Admin non trouvé')
  }
  return admin
}

adminSchema.statics.updateadmin = async function (id, data) {
  if (data.pass) {
    data.pass = await bcrypt.hash(data.pass, 10)
  }
  const result = await this.findByIdAndUpdate(id, data, { new: true, runValidators: true })
  if (!result) {
    throw new Error('Admin non trouvé ou aucune mise à jour effectuée.')
  }
  return result
}

adminSchema.statics.deleteadmin = async function (id) {
  const result = await this.findByIdAndDelete(id)
  if (!result) {
    throw new Error('Admin non trouvé')
  }
  return true
}

const authentification = (req, res, next) => {
  if (!req.session || !req.session.adminId) {
    return res.status(401).json({ message: 'Non autorisé : Session non trouvée ou expirée' })
  }
  next()
}


const Admin = mongoose.model('Admin', adminSchema)

module.exports = {
  Admin,
  authentification,
  protectadminsignup,
}
