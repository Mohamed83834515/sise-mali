import { useEffect, useRef } from 'react'
import {
  Bold,
  Heading1,
  Heading2,
  Italic,
  List,
  RemoveFormatting,
  Strikethrough,
  Underline,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  minHeight?: string
  className?: string
}

export function SimpleRichTextEditor({
  value,
  onChange,
  placeholder = '',
  minHeight = 'min-h-[120px]',
  className,
}: Props) {
  const editorRef = useRef<HTMLDivElement>(null)
  const isInternalChange = useRef(false)

  useEffect(() => {
    if (isInternalChange.current) {
      isInternalChange.current = false
      return
    }
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || ''
    }
  }, [value])

  const exec = (cmd: string, arg?: string) => {
    editorRef.current?.focus()
    document.execCommand(cmd, false, arg)
    if (editorRef.current) {
      isInternalChange.current = true
      onChange(editorRef.current.innerHTML)
    }
  }

  const tools = [
    { icon: Bold, title: 'Gras', onClick: () => exec('bold') },
    { icon: Italic, title: 'Italique', onClick: () => exec('italic') },
    { icon: Underline, title: 'Souligné', onClick: () => exec('underline') },
    { icon: Strikethrough, title: 'Barré', onClick: () => exec('strikeThrough') },
    { icon: Heading1, title: 'Titre 1', onClick: () => exec('formatBlock', 'h1') },
    { icon: Heading2, title: 'Titre 2', onClick: () => exec('formatBlock', 'h2') },
    { icon: List, title: 'Liste', onClick: () => exec('insertUnorderedList') },
    {
      icon: RemoveFormatting,
      title: 'Effacer le format',
      onClick: () => exec('removeFormat'),
    },
  ]

  return (
    <div
      className={cn(
        'overflow-hidden rounded-md border border-input bg-background',
        className
      )}
    >
      <div className='flex flex-wrap items-center gap-1 border-b bg-muted/40 px-2 py-1.5'>
        {tools.map((tool) => {
          const Icon = tool.icon
          return (
            <button
              key={tool.title}
              type='button'
              title={tool.title}
              onMouseDown={(e) => {
                e.preventDefault()
                tool.onClick()
              }}
              className='rounded p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground'
            >
              <Icon className='h-3.5 w-3.5' />
            </button>
          )
        })}
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={(e) => {
          isInternalChange.current = true
          onChange((e.currentTarget as HTMLDivElement).innerHTML)
        }}
        className={cn(
          'prose prose-sm max-w-none p-3 text-sm outline-none focus:bg-background',
          'empty:before:pointer-events-none empty:before:text-muted-foreground empty:before:content-[attr(data-placeholder)]',
          minHeight
        )}
      />
    </div>
  )
}
