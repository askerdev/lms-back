import { v4 as uuidv4 } from 'uuid';

export const imageFileFilter = (req, file, callback) => {
  if (!file.originalname.match(/\.(jpg|jpeg|png|heic)$/)) {
    return callback(new Error('Only image files are allowed!'), false);
  }
  callback(null, true);
};

export const editFileName = (req, file, callback) => {
  callback(
    null,
    `${uuidv4()}|_|${Buffer.from(file.originalname, 'binary').toString(
      'utf8',
    )}`,
  );
};

export const bytesToMb = (bytes: number) => {
  return Math.round((bytes * 1000) / 1024 / 1024) / 1000;
};
