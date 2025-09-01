export const fileFilter = ( req: Express.Request, file: Express.Multer.File, cb: Function ) => {

    if(!file) return cb(new Error('File is not provided'), false);

    const fileExtension = file.mimetype.split('/')[1];
    const validExtensions = ['png', 'jpg', 'jpeg', 'gif', 'webp'];

    if(!validExtensions.includes(fileExtension)) {
        return cb(null, false);
    }
    
    cb(null,true)
}