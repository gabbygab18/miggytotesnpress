import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { db, must } from '@/lib/supabase';
import { PRODUCT_FULL, tidy } from '@/lib/shop';
import type { Params } from '@/lib/page';
import { deleteProduct, saveProduct } from '@/app/admin/actions';
import { AdminPage, productFormProps } from '@/components/admin/Page';
import ProductForm from '@/components/admin/ProductForm';

/** Edit, or add when there's no id (products/create). */
export default async function Page({ params }: Params<{ id?: string }>) {
    await requireAdmin();
    const { id } = await params;
    if (id !== undefined && !/^\d+$/.test(id)) notFound();
    const product = id ? must(await db().from('products').select(PRODUCT_FULL).eq('id', id).maybeSingle()) : null;
    if (id && !product) notFound();
    if (!product) {
        return (
            <AdminPage title="Add product">
                <ProductForm {...await productFormProps()} action={saveProduct.bind(null, null)} />
            </AdminPage>
        );
    }
    tidy(product);

    return (
        <AdminPage title={product.name} actions={<a href={`/products/${product.slug}`} target="_blank" rel="noopener" className="a-btn a-btn-ghost">View on site ↗</a>}>
            <ProductForm key={product.updated_at} {...await productFormProps(product)} action={saveProduct.bind(null, product.id)} remove={deleteProduct.bind(null, product.id)} />
        </AdminPage>
    );
}
