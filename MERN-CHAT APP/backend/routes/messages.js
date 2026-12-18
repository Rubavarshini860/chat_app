const router=require("express").Router();
const Message=require("../models/message");
const auth=require("../middleware/auth");

router.get("/:receiver",auth,async(req,res)=>{
    const{receiver}=req.params;
    const sender=req.user.username;
    const messages=await Message.find({
        $or:[
            {sender,receiver},
            {sender:receiver,receiver:sender}
        ]
    }).sort({createdAt:1});
    res.json(messages);
})

//msg to specific user
router.post("/",auth,async(req,res)=>{

    const {text,receiver}=req.body;
    const message=await Message.create({
        sender:req.user.username,
        receiver,
        text
    })
    res.json(message)
})

module.exports=router;