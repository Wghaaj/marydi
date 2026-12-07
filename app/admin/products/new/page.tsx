"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function NewProductPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);

    const response = await fetch("/api/admin/products", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Could not create product.");
      setLoading(false);
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  const inputClass =
    "w-[100%] h-[50px] rounded-[14px] border border-black/15 bg-transparent mt-5! px-4 outline-none focus:border-[#914c68]";

  const fileClass =
    "block w-[100%] rounded-[14px] border border-black/15 bg-transparent px-4 py-3 text-sm";

  return (
    <div className="max-w-[750px] m-0! text-[#302823] mx-12!">
      <p className="text-xs tracking-[0.2em] font-semibold text-[#914c68]">
        ADMIN
      </p>

      <h1 className="font-serif text-4xl mt-3!">Add product</h1>

      <form
        onSubmit={handleSubmit}
        encType="multipart/form-data"
        className="mt-8! space-y-5"
      >
        <input
          name="name"
          required
          placeholder="Product name"
          className={inputClass}
        />

        <input
          name="price"
          required
          type="number"
          step="0.01"
          min="0"
          placeholder="Price (£)"
          className={inputClass}
        />

        <textarea
          name="description"
          required
          placeholder="Description"
          className="w-[100%] min-h-[160px] mt-5! rounded-[14px] border border-black/15 bg-transparent p-4 outline-none focus:border-[#914c68]"
        />

        <div className="mt-5!">
            <label className="text-sm font-medium">Cover image *</label>
            <input name="image1" required type="file" accept="image/jpeg,image/png,image/webp"
                className={`${fileClass} mt-2!`} />
        </div>

        <div className="mt-5!">
            <label className="text-sm font-medium">Image 2</label>
            <input name="image2" type="file" accept="image/jpeg,image/png,image/webp"
                className={`${fileClass} mt-2!`} />
        </div>

        <div className="mt-5!">
            <label className="text-sm font-medium">Image 3</label>
            <input name="image3" type="file" accept="image/jpeg,image/png,image/webp"
                className={`${fileClass} mt-2!`} />
        </div>

        <div className="mt-5!">
            <label className="text-sm font-medium">Image 4</label>
            <input name="image4" type="file" accept="image/jpeg,image/png,image/webp"
                className={`${fileClass} mt-2!`} />
        </div>
        

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            name="waxtype"
            placeholder="Wax type"
            className={inputClass}
          />

          <input
            name="weightgrams"
            type="number"
            min="1"
            placeholder="Weight (grams)"
            className={inputClass}
          />

          <input
            name="width"
            placeholder="Width"
            className={inputClass}
          />

          <input
            name="height"
            placeholder="Height"
            className={inputClass}
          />
        </div>

        {error && (
          <p className="text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          disabled={loading}
          className="min-w-[180px] h-[52px] mt-5! rounded-full bg-[#683c51] px-6 text-sm font-semibold text-white disabled:opacity-50"
        >
          {loading ? "SAVING..." : "ADD PRODUCT"}
        </button>
      </form>
    </div>
  );
}