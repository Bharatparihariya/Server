import { Product } from "../../models/products.js";

export const getProductsByCategoryId = async (req, res) => {
  const { categoryId } = req.params;
  try {
    const products = await Product.find({ category: categoryId })
      .select("-category")
      .exec();
    return res
      .status(200)
      .send({ message: "Products Fetched Successfully", products });
  } catch (error) {
    return res.status(500).send({ message: error.message });
  }
};
