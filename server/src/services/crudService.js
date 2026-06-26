import { ApiError } from '../utils/ApiError.js';
import { buildPagination } from '../utils/paginate.js';

const applySearch = (searchFields, searchTerm) => {
  if (!searchTerm || !searchFields.length) {
    return {};
  }

  return {
    $or: searchFields.map((field) => ({
      [field]: { $regex: searchTerm, $options: 'i' }
    }))
  };
};

const applyFilters = (filterFields, query) => {
  return filterFields.reduce((accumulator, field) => {
    if (query[field] === undefined || query[field] === '') {
      return accumulator;
    }

    const value = query[field].includes(',') ? query[field].split(',').map((item) => item.trim()) : query[field];
    accumulator[field] = value;
    return accumulator;
  }, {});
};

const applyPopulate = (query, populate = []) => {
  return populate.reduce((currentQuery, populateItem) => currentQuery.populate(populateItem), query);
};

export const createCrudService = ({ model, searchFields = [], filterFields = [], populate = [], defaultSort = '-createdAt' }) => {
  return {
    async list(queryParams = {}) {
      const { page, limit, skip, sort } = buildPagination(queryParams);
      const search = queryParams.search?.trim();
      const conditions = {
        ...applySearch(searchFields, search),
        ...applyFilters(filterFields, queryParams)
      };

      const [items, total] = await Promise.all([
        applyPopulate(model.find(conditions).sort(sort || defaultSort).skip(skip).limit(limit), populate),
        model.countDocuments(conditions)
      ]);

      return {
        items,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    },

    async getById(id) {
      const item = await applyPopulate(model.findById(id), populate);
      if (!item) {
        throw new ApiError(404, 'Resource not found');
      }

      return item;
    },

    async create(payload) {
      return model.create(payload);
    },

    async update(id, payload) {
      const item = await applyPopulate(
        model.findByIdAndUpdate(id, payload, {
          new: true,
          runValidators: true
        }),
        populate
      );

      if (!item) {
        throw new ApiError(404, 'Resource not found');
      }

      return item;
    },

    async remove(id) {
      const item = await model.findByIdAndDelete(id);
      if (!item) {
        throw new ApiError(404, 'Resource not found');
      }

      return item;
    }
  };
};
