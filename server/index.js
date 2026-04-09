const port = 5000;
const express = require('express');
const app = express();
const mongoose = require('mongoose');
const bc = require('bcrypt');
const cors = require('cors');
const user = require('./schemas/UserSchema');
const events = require('./schemas/EventSchema');
const GallerySchema = require('./schemas/GallerySchema');
const gallery = require('./schemas/GallerySchema');
const uri = "mongodb+srv://rajat:8408900279rR@khelclust.wyeg9ik.mongodb.net/?appName=khelclust";


app.use(cors());
app.use(express.json());
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ limit: '50mb', extended: true }))

const conn = mongoose.connect(uri).then(() => { console.log("connection successfull") });

app.post('/admin', async (req, res) => {

    user.findOne({ email: req?.body?.email }).then(async (d) => {
        if (d) {
            let h = await bc.compare(req?.body?.password, d?.password);

            if (h) {
                res.send({
                    code: 200,
                    message: 'login successfull'
                })
            }
            else {
                res.send({
                    code: 401,
                    message: 'invalid credentials'
                })
            }
        }
        else {
            res.send({
                code: 401,
                message: 'invalid credentials'
            })
        }
    })
})

app.post('/reset', async (req, res) => {
    try {
        const { email, oldPassword, newPassword } = req.body

        const d = await user.findOne({ email })

        if (!d) {
            return res.send({
                code: 404,
                message: 'User not found'
            })
        }

        const isMatch = await bc.compare(oldPassword, d.password)

        if (!isMatch) {
            return res.send({
                code: 401,
                message: 'Old password is incorrect'
            })
        }

        const hashedPassword = await bc.hash(newPassword, 10)

        await user.updateOne(
            { email },
            { $set: { password: hashedPassword } }
        )

        res.send({
            code: 200,
            message: 'Password updated successfully'
        })

    } catch (err) {
        console.log(err)
        res.send({
            code: 500,
            message: 'Server error'
        })
    }
})

app.post('/add', (req, res) => {

    const ne = new events(req.body);

    try {
        ne.save().then(() => {
            res.send({
                code: 200,
                message: "event added successfully!"
            })
        })
    }
    catch {
        res.send({
            code: 401,
            message: "something went wrong ! please try again"
        })
    }

})

app.get('/getevents', (req, res) => {
    events.find().then((d) => {
        res.send({
            message: 'events',
            data: d
        })
    })
})

app.post('/event', async (req, res) => {

    try {
        events.findOne({ _id: req.body[0] }).then((d) => {
            if (d) {
                res.send({
                    code: 200,
                    message: "event found",
                    data: d
                })
            }
        })
    }
    catch {
        res.send({
            code: 401,
            message: "event not found !"
        })
    }
})

app.put('/event/:id', async (req, res) => {
    try {
        const { id } = req.params

        await events.findByIdAndUpdate({ _id: id }, req.body)

        res.send({
            code: 200,
            message: 'Event updated successfully'
        })

    } catch (err) {
        console.log(err)
        res.send({
            code: 500,
            message: 'Server error'
        })
    }
})

app.post('/delete', async (req, res) => {
    try {

        const deletedEvent = await events.findByIdAndDelete(req.body.id)

        if (!deletedEvent) {
            return res.send({
                code: 404,
                message: 'Event not found'
            })
        }

        res.send({
            code: 200,
            message: 'Event deleted successfully'
        })

    } catch (err) {
        res.send({
            code: 500,
            message: 'Server error'
        })
    }
})

app.post('/addimg', (req, res) => {
    const g = new gallery(req.body);
    try {
        g.save().then(() => {
            res.send({
                code: 200,
                message: "data saved"
            })
        })
    }
    catch {
        res.send({
            code: 401,
            message: "something went wrong !"
        })
    }
})

app.get('/gallery', (req, res) => {
    gallery.find().then((d) => {
        res.send({
            data: d
        })
    })
})

app.post('/deleteimg', async (req, res) => {

    try {
        const deleteimg = await gallery.findByIdAndDelete(req.body.id);

        if (deleteimg) {
            res.send({
                code: 200,
                message: 'deleted successfully'
            })
        }
    }
    catch {
        res.send({
            code: 404,
            message: 'something went wrong'
        })
    }

})

app.listen(port, () => {
    console.log(`listening on ${port}`);
})