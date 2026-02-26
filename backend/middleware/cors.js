import { environmentVariables } from "../config/env.js";

const { frontend_url } = environmentVariables;
const corsOptions = {
      origin: frontend_url,
      methods: ['GET' ,'POST' ,'PUT', 'DELETE'],
      actionsSuccessStatus: 200

};

export default corsOptions;