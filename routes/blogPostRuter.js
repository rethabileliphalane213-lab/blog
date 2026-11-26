import {Router} from "express"
import multer from "multer"
import verifyToken from "./verifyToken.js"
import prisma from "./db.js"
import supabase from "./superbase-image.js"
import { randomUUID } from "crypto";
import path from "path"
import "dotenv/config";
import authoriseReq from "./functions/authorize.js"

const postRouter=Router()


const storage = multer.memoryStorage()

const upload =  multer({
    storage,
    limits: {
        fileSize: 500 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {

    if (file.fieldname === "file") {
        if (!file.mimetype.startsWith("image/")) {
            return cb(new Error("Only images are allowed for the cover image"));
        }
    }

    if (file.fieldname === "video") {
        if (!file.mimetype.startsWith("video/")) {
            return cb(new Error("Only videos are allowed for the video"));
        }
    }

    cb(null, true);
}
});

postRouter.post("/",verifyToken,authoriseReq("Admin"),upload.fields([{ name: "file", maxCount: 1 },{ name: "video", maxCount: 1 } ]), async (req, res) => {


try{
const {title,post}=req.body
 const file = req.files.file?.[0];
 const video = req.files.video?.[0];

if(!title||!post||!file){
    return res.json({
        error:"Could not retrieve you posts are you sure you sent Everything right"
    })

}

const fileName = `${randomUUID()}${path.extname(file.originalname)}`;

const { data, error } = await supabase.storage
            .from("post-images")
            .upload(fileName, file.buffer, {
                contentType: file.mimetype,
                upsert: false
            });

        if (error) {
            throw error;
        }

        const { data: publicUrlData } = supabase.storage
        .from("post-images")
        .getPublicUrl(data.path);

        let videoUrl = null;

if (video) {
    const videoName = `${randomUUID()}${path.extname(video.originalname)}`;

    const { data: videoData, error: videoError } =
        await supabase.storage
            .from("post-videos")
            .upload(videoName, video.buffer, {
                contentType: video.mimetype,
                upsert: false
            });

    if (videoError) {
        throw videoError;
    }

    const { data: videoUrlData } =
        supabase.storage
            .from("post-videos")
            .getPublicUrl(videoData.path);

    videoUrl = videoUrlData.publicUrl;
}

  const addPost=await prisma.posts.create({
        data:{
            title:title,
           content :post,
           imagePath: publicUrlData.publicUrl,
           videoPath:videoUrl
        }
    })
    res.json({
        succes:"Post added!"
    })
    console.log(addPost.imagePath)
    return
}catch(e){
    console.log(`Fix here: ${e}`)
return res.json({
    error:"Internal error! Failed to save post",
    hint:e 
})
}
})

postRouter.get("/",verifyToken,async(req,res)=>{
    try{
        const data=await prisma.posts.findMany({
            orderBy:{
                id: "desc"
            }
        })
         res.json({
             succes:"Welcome To My Full Stack Journal",
            posts:data
        })
        return
       
    }catch(e){
           console.log(`Fix here: ${e}`)
return res.json({
    error:"Internal error! Failed to fetch post"
})

    }
})


postRouter.delete("/delete/:id",verifyToken,authoriseReq("Admin"),async(req,res)=>{
   const {id}=req.params
    try{
        await prisma.posts.delete({
            where:{
                id:Number(id)
            }
        })
        res.json({
            succes:"Post Deleted"
        })
        return
    }catch(e){
        console.log("error while deleting post. check",e)
        res.json({
            error:"Internal error.Failed to Delete post"
        })
    }
})


postRouter.put("/update/:id",verifyToken,authoriseReq("Admin"),upload.single("file"),async (req, res) => {
        try {
            const id = Number(req.params.id);
            const { title, post } = req.body;
            const file = req.file;

            if (!title?.trim() || !post?.trim()) {
                return res.status(400).json({
                    error: "Title and content are required"
                });
            }

            const existingPost = await prisma.posts.findUnique({
                where: { id }
            });

            if (!existingPost) {
                return res.status(404).json({
                    error: "Post not found"
                });
            }

            let imagePath = existingPost.imagePath;

           
            if (file) {
                const fileName = `${randomUUID()}${path.extname(file.originalname)}`;

                const { data, error } = await supabase.storage
                    .from("post-images")
                    .upload(fileName, file.buffer, {
                        contentType: file.mimetype,
                        upsert: false
                    });

                if (error) {
                    throw error;
                }

                const { data: publicUrlData } = supabase.storage
                    .from("post-images")
                    .getPublicUrl(data.path);

                imagePath = publicUrlData.publicUrl;
            }

            const updatedPost = await prisma.posts.update({
                where: { id },
                data: {
                    title: title,
                    content: post,
                    imagePath: imagePath
                }
            });

            return res.status(200).json({
                succes: "Post updated successfully",
                post: updatedPost
            });

        } catch (error) {
            console.error(error);

            return res.status(500).json({
                error: "Failed to update post"
            });
        }
    }
);

postRouter.post("/comments",verifyToken,async(req,res)=>{
    const{comment,postId}=req.body
    const id=req.user.id
    if(!comment){
         return res.json({
                error: "Enter Comment"
            });
    }
    if(!postId){
        return res.json({
                error: "Inernal Error Post ID not found"
            });
    }
    if(!id){
         return res.json({
                error: "Unauthorized User!"
            });
    }
    try{
        const user = await prisma.user.findFirst({
            where: {
                id: id
            }
        });
        if(!user){
             return res.json({
                error: "Unauthorized User!"
            });
        }
        else{
        const newComment=await prisma.comment.create({
        data:{
            comment:comment,
           userId :id,
           postId: postId,
           name:user.name,
           surname:user.surname
        }
    })
      res.json({
        succes:"Comment added!"
    })
    return
}
    }catch(e){
        console.log("error while adding comment check...",e)
        return res.json({
                error: "Inernal Error Failed to add Comment"
            });

    }
})

postRouter.get("/comments/:id",verifyToken,async(req,res)=>{
    const {id}=req.params
   try{
        const data=await prisma.comment.findMany({
            where:{
                postId:Number(id)
            },
            orderBy:{
                commentId: "desc"
            }
        })
         res.json({
             succes:"Comments retrieved",
            comments:data.length>0?data:[]
        })
        return
       
    }catch(e){
           console.log(`error while fetching comments....check: ${e}`)
return res.json({
    error:"Internal error! Failed to fetch post"
})

    }
})

export default postRouter
