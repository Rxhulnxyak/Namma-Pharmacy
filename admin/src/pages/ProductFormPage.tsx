import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
    useCreateProductMutation,
    useUpdateProductMutation,
    useGetAdminProductsQuery
} from '../store/api/adminProductsApi';
import {
    ArrowLeft,
    Save,
    X,
    Upload,
    Plus,
    Trash2,
    Info
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { toast } from 'react-hot-toast';

const productSchema = z.object({
    name: z.string().min(2, 'Name is required'),
    genericName: z.string().min(2, 'Generic name is required'),
    sku: z.string().min(3, 'SKU is required'),
    price: z.coerce.number().min(0),
    mrp: z.coerce.number().min(0),
    category: z.string().min(1, 'Category is required'),
    stockQuantity: z.coerce.number().min(0),
    description: z.string().optional(),
    packSize: z.string().optional(),
    manufacturer: z.string().min(2, 'Manufacturer is required'),
    brand: z.string().min(2, 'Brand is required'),
    packType: z.enum(['strip', 'bottle', 'tube', 'sachet', 'device', 'other']),
    requiresPrescription: z.boolean(),
});

type ProductFormValues = z.infer<typeof productSchema>;

const ProductFormPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const isEdit = !!id;

    const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
    const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();

    // In a real app we'd have getProductById, here we might filter from list or fetch specifically
    // For brevity I'll fetch and filter if exists
    const { data: productsData } = useGetAdminProductsQuery({});
    const existingProduct = productsData?.data?.find((p: any) => p._id === id);

    const { register, handleSubmit, reset, formState: { errors }, watch } = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema) as any,
        defaultValues: {
            packType: 'strip',
            requiresPrescription: false,
        }
    });

    useEffect(() => {
        if (isEdit && existingProduct) {
            reset({
                ...existingProduct,
                category: existingProduct.category?._id || existingProduct.category
            });
        }
    }, [isEdit, existingProduct, reset]);

    const onSubmit = async (data: ProductFormValues) => {
        try {
            const slug = data.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
            const payload = { ...data, slug };

            if (isEdit) {
                await updateProduct({ id: id!, ...payload }).unwrap();
                toast.success('Product updated successfully');
            } else {
                await createProduct(payload).unwrap();
                toast.success('Product created successfully');
            }
            navigate('/products');
        } catch (err: any) {
            toast.error(err.data?.message || 'Something went wrong');
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => navigate('/products')}>
                        <ArrowLeft size={20} />
                    </Button>
                    <h2 className="text-2xl font-bold text-slate-800">{isEdit ? 'Edit Product' : 'Add New Product'}</h2>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => navigate('/products')}>Cancel</Button>
                    <Button onClick={handleSubmit(onSubmit as any)} disabled={isCreating || isUpdating}>
                        <Save size={18} className="mr-2" /> {isEdit ? 'Update Product' : 'Save Product'}
                    </Button>
                </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Left Column: Basic Info */}
                    <div className="md:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">General Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2 col-span-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Product Name</label>
                                        <Input {...register('name')} placeholder="e.g. Paracetamol 500mg" />
                                        {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Generic Name</label>
                                        <Input {...register('genericName')} placeholder="e.g. Acetaminophen" />
                                        {errors.genericName && <p className="text-xs text-red-500">{errors.genericName.message}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase">SKU / Barcode</label>
                                        <Input {...register('sku')} placeholder="SKU123456" />
                                        {errors.sku && <p className="text-xs text-red-500">{errors.sku.message}</p>}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                                    <textarea
                                        {...register('description')}
                                        className="w-full min-h-[120px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans"
                                        placeholder="Write a clear description of the product..."
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Pricing & Stock</CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Price (Sale Price)</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-3 text-slate-400">₹</span>
                                        <Input {...register('price')} type="number" step="0.01" className="pl-8" />
                                    </div>
                                    {errors.price && <p className="text-xs text-red-500">{errors.price.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase">MRP (Maximum Retail Price)</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-3 text-slate-400">₹</span>
                                        <Input {...register('mrp')} type="number" step="0.01" className="pl-8" />
                                    </div>
                                    {errors.mrp && <p className="text-xs text-red-500">{errors.mrp.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Initial Stock Quantity</label>
                                    <Input {...register('stockQuantity')} type="number" />
                                    {errors.stockQuantity && <p className="text-xs text-red-500">{errors.stockQuantity.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Pack Size</label>
                                    <Input {...register('packSize')} placeholder="e.g. 10 Tablets / Stripe" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Meta & Media */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Organization</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
                                    <select
                                        {...register('category')}
                                        className="w-full h-11 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans"
                                    >
                                        <option value="">Select Category</option>
                                        <option value="65e8a1d2f8e4b1a2c3d4e5f6">Medicines</option>
                                        <option value="65e8a1d2f8e4b1a2c3d4e5f7">Personal Care</option>
                                    </select>
                                    {errors.category && <p className="text-xs text-red-500">{errors.category.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Manufacturer</label>
                                    <Input {...register('manufacturer')} placeholder="e.g. Cipla Ltd" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Brand</label>
                                    <Input {...register('brand')} placeholder="e.g. Cipla" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Pack Type</label>
                                    <select
                                        {...register('packType')}
                                        className="w-full h-11 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans"
                                    >
                                        <option value="strip">Strip</option>
                                        <option value="bottle">Bottle</option>
                                        <option value="tube">Tube</option>
                                        <option value="device">Device</option>
                                    </select>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-blue-50/30 border-blue-100">
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        id="rx"
                                        {...register('requiresPrescription')}
                                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                                    />
                                    <label htmlFor="rx" className="text-sm font-bold text-blue-800">Requires Prescription</label>
                                </div>
                                <p className="text-xs text-blue-500 mt-2 flex items-center gap-1">
                                    <Info size={12} /> Enabling this will require users to upload a valid Rx during checkout.
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Product Media</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center text-center group hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer">
                                    <div className="p-3 bg-slate-50 rounded-full text-slate-400 group-hover:text-blue-500 group-hover:bg-white transition-all shadow-sm mb-4">
                                        <Upload size={24} />
                                    </div>
                                    <p className="text-sm font-bold text-slate-800">Upload Product Images</p>
                                    <p className="text-xs text-slate-500 mt-1">PNG, JPG up to 10MB</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default ProductFormPage;
