from langchain_core.output_parsers import PydanticOutputParser

from services.llm import get_llm


class DocumentParser:
    def __init__(self, schema, prompt):
        self.schema = schema
        self.prompt = prompt
        self.llm = get_llm()

    def build_chain(self):
        parser = PydanticOutputParser(
            pydantic_object=self.schema
        )

        chain = (
            self.prompt.partial(
                format_instructions=parser.get_format_instructions()
            )
            | self.llm
            | parser
        )

        return chain

    def parse(self, document: str):
        chain = self.build_chain()

        result = chain.invoke({
            "document": document
        })

        return result