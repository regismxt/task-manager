import Task from '../models/task.js'


export const getAll    = async (req, res) => res.json(await Task.find())
export const getOne    = async (req, res) => res.json(await Task.findById(req.params.id))
export const create    = async (req, res) => res.json(await Task.create(req.body))
export const update    = async (req, res) => res.json(await Task.findByIdAndUpdate(req.params.id, req.body, { new: true }))
export const remove    = async (req, res) => { await Task.findByIdAndDelete(req.params.id); res.json({ ok: true }) }