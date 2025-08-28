import { Application } from "../models/application.model";
import * as factory from "./factoryController";

export const getAllApplications = factory.getAll(Application);
export const getOneApplication = factory.getOne(Application);
export const createApplication = factory.createOne(Application);
export const updateApplication = factory.updateOne(Application);
export const deleteApplication = factory.deleteOne(Application);