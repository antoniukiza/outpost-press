import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-[356px] items-center font-sans gap-2 border border-black bg-white px-4 py-3 text-base tracking-[-0.02em] text-black",
          error: "bg-black text-white",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
