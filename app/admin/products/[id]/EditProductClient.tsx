"use client";

import Image from "next/image";
import { ChangeEvent, FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  image1: string;
  image2: string | null;
  image3: string | null;
  image4: string | null;
  waxtype: string | null;
  width: string | null;
  height: string | null;
  weightgrams: number | null;
  isactive: boolean;
};

export default function EditProductClient({ product }: { product: Product }) {
  const router = useRouter();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [removeImage1, setRemoveImage1] = useState(false);
  const [removeImage2, setRemoveImage2] = useState(false);
  const [removeImage3, setRemoveImage3] = useState(false);
  const [removeImage4, setRemoveImage4] = useState(false);

  const [preview1, setPreview1] = useState<string | null>(product.image1);
  const [preview2, setPreview2] = useState<string | null>(product.image2);
  const [preview3, setPreview3] = useState<string | null>(product.image3);
  const [preview4, setPreview4] = useState<string | null>(product.image4);

  async function handleRestore() {
    setError("");

    const response = await fetch(`/api/admin/products/${product.id}`, {
      method: "PUT",
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Could not restore product.");
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  async function handleArchive() {
    const confirmed = window.confirm("Archive this product?");
    if (!confirmed) return;

    setError("");

    const response = await fetch(`/api/admin/products/${product.id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Could not archive product.");
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);
    const newCover = formData.get("image1") as File | null;

    if (removeImage1 && (!newCover || newCover.size === 0)) {
      setError("Please choose a new cover image before saving.");
      setLoading(false);
      return;
    }

    formData.set("removeImage1", String(removeImage1));
    formData.set("removeImage2", String(removeImage2));
    formData.set("removeImage3", String(removeImage3));
    formData.set("removeImage4", String(removeImage4));

    const response = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Could not update product.");
      setLoading(false);
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
    imageNumber: 1 | 2 | 3 | 4
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    const preview = URL.createObjectURL(file);

    if (imageNumber === 1) {
      setPreview1(preview);
      setRemoveImage1(false);
    }

    if (imageNumber === 2) {
      setPreview2(preview);
      setRemoveImage2(false);
    }

    if (imageNumber === 3) {
      setPreview3(preview);
      setRemoveImage3(false);
    }

    if (imageNumber === 4) {
      setPreview4(preview);
      setRemoveImage4(false);
    }
  }

  const inputClass =
    "w-[100%] h-[50px] rounded-[14px] border border-black/15 bg-transparent px-4 outline-none focus:border-[#914c68]";

  return (
    <div className="max-w-[750px] m-0! text-[#302823]">
      <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">
        ADMIN
      </p>

      <h1 className="font-serif text-4xl mt-3!">Edit product</h1>

      <form onSubmit={handleSubmit} encType="multipart/form-data" className="mt-8! space-y-6">
        <input name="name" required defaultValue={product.name} className={inputClass} />

        <input name="price" required type="number" step="0.01" min="0"
          defaultValue={product.price} className={inputClass} />

        <textarea name="description" required defaultValue={product.description}
          className="w-[100%] min-h-[160px] rounded-[14px] border border-black/15 bg-transparent p-4 outline-none focus:border-[#914c68]" />

        <ImageField
          label="Cover image"
          name="image1"
          preview={removeImage1 ? null : preview1}
          removed={removeImage1}
          requiredReplacement={removeImage1}
          onRemove={() => {
            setRemoveImage1(true);
            setPreview1(null);
          }}
          onFileChange={(event) => handleFileChange(event, 1)}
        />

        <ImageField
          label="Image 2"
          name="image2"
          preview={removeImage2 ? null : preview2}
          removed={removeImage2}
          onRemove={() => {
            setRemoveImage2(true);
            setPreview2(null);
          }}
          onFileChange={(event) => handleFileChange(event, 2)}
        />

        <ImageField
          label="Image 3"
          name="image3"
          preview={removeImage3 ? null : preview3}
          removed={removeImage3}
          onRemove={() => {
            setRemoveImage3(true);
            setPreview3(null);
          }}
          onFileChange={(event) => handleFileChange(event, 3)}
        />

        <ImageField
          label="Image 4"
          name="image4"
          preview={removeImage4 ? null : preview4}
          removed={removeImage4}
          onRemove={() => {
            setRemoveImage4(true);
            setPreview4(null);
          }}
          onFileChange={(event) => handleFileChange(event, 4)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input name="waxtype" defaultValue={product.waxtype || ""} placeholder="Wax type" className={inputClass} />

          <input name="weightgrams" type="number" min="1" defaultValue={product.weightgrams || ""}
            placeholder="Weight (grams)" className={inputClass} />

          <input name="width" defaultValue={product.width || ""} placeholder="Width" className={inputClass} />

          <input name="height" defaultValue={product.height || ""} placeholder="Height" className={inputClass} />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex flex-wrap gap-4">
          <button disabled={loading}
            className="min-w-[180px] h-[52px] rounded-full mt-5! bg-[#683c51] px-6 text-sm font-semibold text-white disabled:opacity-50">
            {loading ? "SAVING..." : "SAVE CHANGES"}
          </button>

          {product.isactive ? (
            <button type="button" onClick={handleArchive}
              className="min-w-[140px] h-[52px] mt-5! rounded-full border border-red-500 px-6 text-sm font-semibold text-red-600">
              ARCHIVE
            </button>
          ) : (
            <button type="button" onClick={handleRestore}
              className="min-w-[140px] h-[52px] mt-5! rounded-full border border-[#683c51] px-6 text-sm font-semibold text-[#683c51]">
              RESTORE
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function ImageField({
  label,
  name,
  preview,
  removed,
  requiredReplacement = false,
  onRemove,
  onFileChange,
}: {
  label: string;
  name: string;
  preview: string | null;
  removed: boolean;
  requiredReplacement?: boolean;
  onRemove: () => void;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>

      {preview && (
        <div className="mt-3!">
          <div className="relative w-[160px] h-[160px] overflow-hidden rounded-[16px] bg-[#F0EFEC] m-0!">
            <Image src={preview} alt={label} fill unoptimized className="object-cover" />
          </div>

          <button type="button" onClick={onRemove}
            className="mt-2! text-xs font-semibold text-red-600">
            REMOVE IMAGE
          </button>
        </div>
      )}

      {removed && (
        <p className="text-xs text-red-600 mt-2!">
          {requiredReplacement
            ? "Old cover removed. Choose a new cover below."
            : "Image will be removed unless you choose a new one below."}
        </p>
      )}

      <input
        name={name}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={onFileChange}
        className="block mt-3! text-sm"
      />
    </div>
  );
}