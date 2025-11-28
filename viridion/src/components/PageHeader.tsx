interface PageHeaderProps {
    title: string;
    subtitle: string;
    }
    const PageHeader = ({ title, subtitle }: PageHeaderProps) => {
    return (
    <div className="px-8 pt-6 pb-8">
    <div className="max-w-7xl mx-auto">
    <div className="border-b-2 border-emerald-900 pb-3">
    <h2 className="text-4xl font-light text-emerald-900 tracking-wide mb-1">
    {title}
    </h2>
    <p className="text-emerald-700 text-sm font-light tracking-wide">
    {subtitle}
    </p>
    </div>
    </div>
    </div>
    );
    };
    export default PageHeader;