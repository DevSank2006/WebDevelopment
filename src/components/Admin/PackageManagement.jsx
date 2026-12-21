import { useEffect, useMemo, useState } from 'react';
import { PackagePlus, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import AdminApi from './AdminApi.js';
import { fetchAllServices,deactivateService,activateService,updatePackage,deleteService,createService } from "./AdminBackendApi.js";
import {
  AdminPageLayout,
  AdminStatusBadge,
  adminCardClass,
adminInputClass,
} from './AdminPageLayout.jsx';

const emptyPackage = {
  title: '',
          category: 'CORPORATE',
          price: '',
          totalPages: '',
          estimatedDays: '',
          description: '',
          features: '',
          imageUrl: '',
 
};

function PackageFormModal({ packageData, onChange, onClose,onSubmit}) {


  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/70 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="package-form-title"
        className="glass-strong my-auto w-full max-w-2xl rounded-3xl p-5 shadow-2xl sm:p-7"
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id="package-form-title" className="font-display text-xl font-semibold">
            {packageData.id ? 'Edit package' : 'Add package'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 text-slate-400 hover:bg-white/10">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm text-slate-300 sm:col-span-2">
            Package name
            <input required value={packageData.title} onChange={(event) => onChange('title', event.target.value)} className={adminInputClass} />
          </label>
          <label className="text-sm text-slate-300">
            Category
            <select value={packageData.category} onChange={(event) => onChange('category', event.target.value)} className={adminInputClass}>
              {[ 'CORPORATE','ECOMMERCE','SAAS','HOSPITAL','CLOTHING','EDUCATION'].map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label className="text-sm text-slate-300">
            Price (₹)
            <input required min="0" type="number" value={packageData.price} onChange={(event) => onChange('price', event.target.value)} className={adminInputClass} />
          </label>
          <label className="text-sm text-slate-300">
            Number of pages
            <input min="1" required type="number" value={packageData.totalPages} onChange={(event) => onChange('totalPages', event.target.value)} className={adminInputClass} />
          </label>
          <label className="text-sm text-slate-300">
            Delivery days
            <input required min="1" type="number" value={packageData.estimatedDays} onChange={(event) => onChange('estimatedDays', event.target.value)} className={adminInputClass} />
          </label>
          <label className="text-sm text-slate-300 sm:col-span-2">
            Description
            <textarea required rows={3} value={packageData.description} onChange={(event) => onChange('description', event.target.value)} className={adminInputClass} />
          </label>
          <label className="text-sm text-slate-300 sm:col-span-2">
            Features (one per line)
            <textarea required rows={3} value={packageData.features} onChange={(event) => onChange('features', event.target.value)} className={adminInputClass} />
          </label>
          <label className="text-sm text-slate-300 sm:col-span-2">
            Image URL (optional)
            <input type="url" value={packageData.imageUrl} onChange={(event) => onChange('imageUrl', event.target.value)} className={adminInputClass} />
          </label>
         
          <div className="flex justify-end gap-3 pt-2 sm:col-span-2">
            <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary">Save package</button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState([]);
  const[services,setServices]=useState([]);
  const [search, setSearch] = useState('');
  const [editor, setEditor] = useState(null);
  const [error, setError] = useState('');





  async function loadPackages() {
    try {
       const services = await fetchAllServices();
            setPackages(services)
            console.log(services);
    } catch {
      setError('Could not load packages.');
    }
  }

  useEffect(() => {
    
    loadPackages();
  }, []);

  const filteredPackages = useMemo(() => {
    const query = search.trim().toLowerCase();
    return packages.filter((item) =>
      `${item.title} ${item.category}`.toUpperCase().includes(query),
    );
  }, [packages, search]);

  function changeEditor(field, value) {
    setEditor((current) => ({ ...current, [field]: value }));
  }

  async function savePackage(event) {
    event.preventDefault();
  
    const payload = {
    title: editor.title,
    category: editor.category,
    price: Number(editor.price),
    description: editor.description,
    totalPages: Number(editor.totalPages || 0),
    estimatedDays: Number(editor.estimatedDays || 0),
    imageUrl: editor.imageUrl,
    features: Array.isArray(editor.features)
      ? editor.features
      : editor.features
          .split('\n')
          .map((feature) => feature.trim())
          .filter(Boolean),
  };


      try {
    if (editor.id) {
      // ID exists: update existing package
      await updatePackage(editor.id, payload);
      console.log("Package updated successfully");
    } else {
      // No ID: create a new package
      await createService(payload);
      console.log("Package created successfully");
    }

    await loadPackages();

    setEditor(null);
    setError('');

  } catch (error) {
    console.error("Failed to save package:", error);
    setError(
      error.response?.data?.message || "Could not save package."
    );
  }



      
  }

  async function toggleAvailability(item) {
        try {
          if(item.active){
            await deactivateService(item.id);
          }else{
             await activateService(item.id);
          }
        

        // Refresh the services list
        await loadPackages();

        console.log("Service deactivated successfully");
    } catch (error) {
         console.error('Failed to update availability:', error);
    setError('Could not update package availability.');
    }

  }

  async function deletePackage(item) {
    if (!window.confirm(`Delete “${item.title}”?`)) return;

    try {
      await deleteService(item.id);
      await loadPackages();
    } catch {
      setError('Could not delete this package.');
    }
  }

  function openEditor(item = null) {
    console.log(item)
    setEditor(
      item
        ? { ...item, features: (item.features || []).join('\n') }
        : { ...emptyPackage },
    );
  }

  return (
    <AdminPageLayout
      title="Packages management"
      description="Add and update packages, edit features, and control availability."
      actions={(
        <button type="button" onClick={() => openEditor()} className="btn-primary">
          <Plus size={16} /> Add package
        </button>
      )}
    >
      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-rose-300/10 p-3 text-sm text-rose-200">
          {error}
        </p>
      )}

      <section className={adminCardClass}>
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-semibold">Package catalog</h2>
            <p className="mt-1 text-sm text-slate-400">{packages.length} packages in the catalog</p>
          </div>
          <label className="relative block sm:w-72">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search packages" className="w-full rounded-full border border-white/10 bg-[#080d20]/70 py-2.5 pl-10 pr-4 text-sm outline-none placeholder:text-slate-600 focus:border-blue-400/50" />
          </label>
        </div>

        {filteredPackages.length === 0 ? (
          <p className="rounded-2xl border border-white/10 p-7 text-center text-sm text-slate-400">
            No packages match your search.
          </p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {filteredPackages.map((item) => (
              <article key={item.id} className="rounded-2xl border border-white/10 bg-white/[.025] p-4 sm:p-5">
                <div className="flex gap-4">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-blue-400/10 text-blue-200">
                      <PackagePlus size={22} />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-blue-200">{item.category}</p>
                        <h3 className="mt-1 font-semibold">{item.title}</h3>
                      </div>
                      <p className="font-display text-lg font-bold">{`₹${Number(item.price).toLocaleString('en-IN')}`}</p>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-400">{item.description}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{item.totalPages || 0} pages</span>
                      <span>·</span>
                      <span>{item.estimatedDays || 0} days</span>
                      <AdminStatusBadge status={item.status} />
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      {(item.features || []).join(' · ') || 'No features listed'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-white/10 pt-3">
                  <button type="button" onClick={() => toggleAvailability(item)} className="rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">
                    {item.active==true ? 'Deactivate' : 'Activate'}
                  </button>
                  <button type="button" onClick={() => openEditor(item)} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">
                    <Pencil size={14} /> Edit
                  </button>
                  
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {editor && (
        <PackageFormModal
          packageData={editor}
          onChange={changeEditor}
          onClose={() => setEditor(null)}
          onSubmit={savePackage}
        />
      )}
    </AdminPageLayout>
  );
}
