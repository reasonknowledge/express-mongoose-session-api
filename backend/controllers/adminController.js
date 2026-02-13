// controllers/adminController.js
const { Admin } = require('../models/adminModel')

const signup = async (req, res) => {
  try {
    const adminId = await Admin.createadmin(req.body)
    console.log(`[AdminController] Admin ${adminId} créé avec succès.`)
    res.status(201).json({ message: 'Admin créé avec succès', adminId })
  } catch (error) {
    console.error(`[AdminController] Erreur lors de l'inscription : ${error.message}`)
    res.status(400).json({ error: error.message })
  }
}

const signin = async (req, res) => {
  try {
    const { email, pass } = req.body
    console.log(`[AdminController] Tentative de connexion pour : ${email}`)
    const adminData = await Admin.signinadmin(email, pass)

    req.session.regenerate((err) => {
      if (err) {
        console.error('[AdminController] Erreur lors de la régénération de session :', err)
        return res.status(500).json({ error: 'Erreur serveur lors de la connexion' })
      }

      req.session.adminId = adminData.id
      req.session.adminRole = adminData.role

      req.session.save((saveErr) => {
        if (saveErr) {
          console.error('[AdminController] Erreur lors de la sauvegarde de session après régénération :', saveErr)
          return res.status(500).json({ error: 'Erreur serveur lors de la connexion' })
        }

        console.log(`[AdminController] Connexion réussie pour ${email}. ID de session: ${req.session.id}`)
        console.log('[AdminController] Contenu de req.session après ajout des données et sauvegarde :', req.session)

        res.status(200).json({ message: 'Connexion réussie !' })
      })
    })
  } catch (error) {
    console.error(`[AdminController] Erreur de connexion pour ${req.body.email}: ${error.message}`)
    res.status(401).json({ error: error.message })
  }
}

const getadmins = async (req, res) => {
  try {
    console.log(`[AdminController] Requête pour récupérer tous les admins par adminId: ${req.session.adminId}`)
    const admins = await Admin.getalladmins()
    res.status(200).json(admins)
  } catch (error) {
    console.error(`[AdminController] Erreur lors de la récupération des admins : ${error.message}`)
    res.status(500).json({ error: error.message })
  }
}

const getadminbyid = async (req, res) => {
  try {
    console.log(`[AdminController] Requête pour récupérer admin par ID: ${req.params.id}`)
    const adminData = await Admin.getadminbyid(req.params.id)
    if (!adminData) {
      console.warn(`[AdminController] Admin non trouvé pour ID: ${req.params.id}`)
      return res.status(404).json({ error: 'Admin non trouvé' })
    }
    res.status(200).json(adminData)
  } catch (error) {
    console.error(`[AdminController] Erreur lors de la récupération de l'admin par ID ${req.params.id} : ${error.message}`)
    res.status(404).json({ error: error.message })
  }
}

const updateadmin = async (req, res) => {
  try {
    console.log(`[AdminController] Requête pour mettre à jour admin ID: ${req.params.id}`)
    await Admin.updateadmin(req.params.id, req.body)
    res.status(200).json({ message: 'Admin mis à jour avec succès' })
  } catch (error) {
    console.error(`[AdminController] Erreur lors de la mise à jour de l'admin ID ${req.params.id} : ${error.message}`)
    res.status(400).json({ error: error.message })
  }
}

const deleteadmin = async (req, res) => {
  try {
    console.log(`[AdminController] Requête pour supprimer admin ID: ${req.params.id}`)
    await Admin.deleteadmin(req.params.id)
    res.status(200).json({ message: 'Admin supprimé avec succès' })
  } catch (error) {
    console.error(`[AdminController] Erreur lors de la suppression de l'admin ID ${req.params.id} : ${error.message}`)
    res.status(404).json({ error: error.message })
  }
}

const logout = (req, res) => {
  console.log(`[AdminController] Tentative de déconnexion pour session ID: ${req.session.id}`)
  req.session.destroy((err) => {
    if (err) {
      console.error('[AdminController] Erreur lors de la destruction de session :', err)
      return res.status(500).json({ error: 'Erreur serveur lors de la déconnexion' })
    }
    console.log('[AdminController] Déconnexion réussie. Session détruite.')
    res.status(200).json({ message: 'Déconnexion réussie' })
  })
}

module.exports = {
  signup,
  signin,
  getadmins,
  getadminbyid,
  updateadmin,
  deleteadmin,
  logout,
}
