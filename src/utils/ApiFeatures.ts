import { Query } from "mongoose";

interface QueryString {
    [key: string]: any;
}

class ApiFeatures<T> {
    query: Query<any, T>;
    queryString: QueryString;

    constructor(query: Query<any, T>, queryString: QueryString) {
        this.query = query;
        this.queryString = queryString;
    }

    // FILTERING  /* support ?field=value & advanced operators */
    filter(): this {
        const queryObj = { ...this.queryString };
        const excludedFields = ["page", "sort", "limit", "fields"];
        excludedFields.forEach((el) => delete queryObj[el]);

        // Advanced filtering: gte, lte, gt, lt
        let queryStr = JSON.stringify(queryObj);
        queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);

        this.query = this.query.find(JSON.parse(queryStr));
        return this;
    }

    // SORTING  /* support ?sort=field1,-field2 */
    sort(): this {
        if (this.queryString.sort) {
            const sortBy = (this.queryString.sort as string).split(",").join(" ");
            this.query = this.query.sort(sortBy);
        } else {
            this.query = this.query.sort("-createdAt"); // default sort
        }
        return this;
    }

    // FIELD LIMITING  /* support ?fields=name,price */
    limitFields(): this {
        if (this.queryString.fields) {
            const fields = (this.queryString.fields as string).split(",").join(" ");
            this.query = this.query.select(fields);
        } else {
            this.query = this.query.select("-__v"); // exclude __v by default
        }
        return this;
    }

    // PAGINATION  /* support ?page=2&limit=20 */
    paginate(): this {
        const page = parseInt(this.queryString.page as string, 10) || 1;

        // DEFAULT limit here
        const DEFAULT_LIMIT = 20; // <--- change this value to whatever you want
        const limit = parseInt(this.queryString.limit as string, 10) || DEFAULT_LIMIT;

        const skip = (page - 1) * limit;

        this.query = this.query.skip(skip).limit(limit);
        return this;
    }
}

export default ApiFeatures;
