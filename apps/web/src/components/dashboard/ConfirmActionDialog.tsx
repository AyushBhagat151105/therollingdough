import { Dialog } from "@base-ui/react/dialog";
import { Warning, Check } from "@phosphor-icons/react";

interface ConfirmActionDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText: string;
  variant: "success" | "destructive";
  isLoading: boolean;
  children?: React.ReactNode;
}

export function ConfirmActionDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmText,
  variant,
  isLoading,
  children,
}: ConfirmActionDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Dialog.Portal>
        {/* Backdrop overlay */}
        <Dialog.Backdrop className="fixed inset-0 bg-background/80 backdrop-blur-md z-50
                                    transition-all duration-300 data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out" />
        
        {/* Dialog Content Wrapper */}
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <Dialog.Popup className="w-full max-w-md bg-surface border border-white/8 rounded-3xl p-6 md:p-8 shadow-[0_32px_96px_oklch(0_0_0/0.6)]
                                     focus:outline-none transition-all duration-300
                                     data-[state=open]:animate-scale-in data-[state=closed]:animate-scale-out">
            <div className="flex flex-col items-center text-center">
              {/* Icon Container */}
              <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-5
                               ${variant === "success" 
                                 ? "bg-green-500/10 text-green-400 border border-green-500/20" 
                                 : "bg-red-500/10 text-red-400 border border-red-500/20"
                               }`}>
                {variant === "success" ? (
                  <Check size={24} weight="bold" />
                ) : (
                  <Warning size={24} weight="bold" />
                )}
              </div>

              {/* Title */}
              <Dialog.Title className="text-xl font-bold text-foreground mb-2 tracking-tight">
                {title}
              </Dialog.Title>

              {/* Description */}
              <Dialog.Description className="text-foreground-muted text-sm leading-relaxed mb-6">
                {description}
              </Dialog.Description>

              {/* Inner Children (e.g. Textarea for rejection note) */}
              {children && (
                <div className="w-full mb-6">
                  {children}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 w-full">
                <Dialog.Close 
                  onClick={onClose}
                  disabled={isLoading}
                  className="flex-1 px-5 py-3 bg-surface-raised border border-white/8 text-foreground font-semibold rounded-full
                             hover:bg-white/5 active:scale-[0.98] transition-all duration-150 cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </Dialog.Close>

                <button
                  type="button"
                  onClick={onConfirm}
                  disabled={isLoading}
                  className={`flex-1 px-5 py-3 font-semibold rounded-full flex items-center justify-center gap-2
                             active:scale-[0.98] transition-all duration-150 cursor-pointer disabled:opacity-50
                             ${variant === "success"
                               ? "bg-green-600 text-white hover:bg-green-500"
                               : "bg-red-600 text-white hover:bg-red-500"
                             }`}
                >
                  {isLoading ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    confirmText
                  )}
                </button>
              </div>
            </div>
          </Dialog.Popup>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
